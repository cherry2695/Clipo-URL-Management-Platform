import { useState } from 'react';
import Modal from '../common/Modal';
import LinkForm from './LinkForm';
import linkService from '../../services/linkService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function EditLinkModal({ link, isOpen, onClose, onUpdated }) {
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  if (!link) return null;

  const handleSubmit = async (payload) => {
    setLoading(true);
    try {
      const updated = await linkService.updateLink(link.id, payload);
      toast.success('Link updated successfully');
      onUpdated?.(updated);
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Short Link"
      description={`Updating /${link.shortCode}`}
      maxWidth="max-w-xl"
    >
      <LinkForm
        key={link.id}
        initialData={link}
        onSubmit={handleSubmit}
        onCancel={onClose}
        submitLabel="Save Changes"
        loading={loading}
      />
    </Modal>
  );
}
