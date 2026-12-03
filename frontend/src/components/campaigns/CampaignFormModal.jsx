import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';

export default function CampaignFormModal({ isOpen, onClose, initialData, onSubmit, loading }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(initialData?.name || '');
      setDescription(initialData?.description || '');
      setError('');
    }
  }, [isOpen, initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      setError('Campaign name must be at least 2 characters');
      return;
    }
    onSubmit({ name: name.trim(), description: description.trim() || null });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Campaign' : 'Create Campaign'}
      description="Group related marketing or product links under a single campaign."
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Campaign Name *"
          name="name"
          placeholder="Q4 Product Launch"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={error}
          required
        />
        <div>
          <label htmlFor="campaign-desc" className="block text-sm font-medium text-[#172033] mb-1.5">
            Description (Optional)
          </label>
          <textarea
            id="campaign-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Track social, email, and QR traffic for our Q4 release..."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#172033] placeholder:text-[#94A3B8] focus-ring"
          />
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {initialData ? 'Save Changes' : 'Create Campaign'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
