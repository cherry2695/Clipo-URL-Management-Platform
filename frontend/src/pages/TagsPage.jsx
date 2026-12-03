import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, Tags as TagsIcon, Trash2 } from 'lucide-react';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import { CardSkeleton } from '../components/common/LoadingSkeleton';
import tagService from '../services/tagService';
import { extractErrorMessage } from '../services/api';
import { formatDate, formatNumber } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

const PRESET_COLORS = ['#635BFF', '#3867E8', '#16A34A', '#F59E0B', '#DC2626', '#EC4899', '#0EA5E9'];

export default function TagsPage() {
  const toast = useToast();
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTag, setEditingTag] = useState(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState('#635BFF');
  const [saving, setSaving] = useState(false);

  const [deletingTag, setDeletingTag] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadTags = useCallback(async () => {
    setLoading(true);
    try {
      const list = await tagService.getTags();
      setTags(list || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load tags'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadTags();
  }, [loadTags]);

  const openCreateModal = () => {
    setEditingTag(null);
    setName('');
    setColor('#635BFF');
    setModalOpen(true);
  };

  const openEditModal = (tag) => {
    setEditingTag(tag);
    setName(tag.name);
    setColor(tag.color || '#635BFF');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      if (editingTag) {
        await tagService.updateTag(editingTag.id, { name: name.trim(), color });
        toast.success('Tag updated');
      } else {
        await tagService.createTag({ name: name.trim(), color });
        toast.success('Tag created');
      }
      setModalOpen(false);
      loadTags();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTag) return;
    setDeleteLoading(true);
    try {
      await tagService.deleteTag(deletingTag.id);
      toast.success('Tag deleted');
      setDeletingTag(null);
      loadTags();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">Tags &amp; Organization</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Label links with reusable tags to quickly filter across channels and teams.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4" />
          Create Tag
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : tags.length === 0 ? (
        <div className="card-surface">
          <EmptyState
            icon={TagsIcon}
            title="No tags created yet"
            description="Create tags like 'Newsletter', 'Social', or 'Documentation' to organize your links."
            action={
              <Button onClick={openCreateModal}>
                <Plus className="w-4 h-4" />
                Create First Tag
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tags.map((tag) => (
            <div key={tag.id} className="card-surface p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: tag.color }}
                  />
                  <h2 className="text-base font-semibold text-[#172033] truncate">{tag.name}</h2>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(tag)}
                    aria-label="Edit tag"
                    className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-slate-100"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingTag(tag)}
                    aria-label="Delete tag"
                    className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB] text-xs">
                <span className="text-[#64748B]">
                  <strong className="text-[#172033]">{formatNumber(tag.linkCount)}</strong> tagged links &middot;{' '}
                  {formatDate(tag.createdAt)}
                </span>
                <Link
                  to={`/links?tagId=${tag.id}`}
                  className="font-medium text-[#635BFF] hover:underline"
                >
                  Filter Links &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTag ? 'Edit Tag' : 'Create Tag'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Tag Name *"
            name="tagName"
            placeholder="e.g. Newsletter"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <div>
            <label className="block text-sm font-medium text-[#172033] mb-2">Tag Color</label>
            <div className="flex items-center gap-2.5 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Select color ${c}`}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    color.toUpperCase() === c ? 'border-[#172033] scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                aria-label="Custom tag color"
                className="w-8 h-8 rounded cursor-pointer border border-[#E5E7EB]"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingTag ? 'Save Tag' : 'Create Tag'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deletingTag)}
        onClose={() => setDeletingTag(null)}
        onConfirm={handleConfirmDelete}
        title="Delete tag"
        message={`Remove tag "${deletingTag?.name}"? Links with this tag will not be deleted.`}
        loading={deleteLoading}
      />
    </div>
  );
}
