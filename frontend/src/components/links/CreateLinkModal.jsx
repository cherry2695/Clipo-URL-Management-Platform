import { useState } from 'react';
import Modal from '../common/Modal';
import LinkForm from './LinkForm';
import linkService from '../../services/linkService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function CreateLinkModal({ isOpen, onClose, onCreated }) {
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleSubmit = async (payload) => {
    setLoading(true);
    try {
      const created = await linkService.createLink(payload);
      toast.success('Short link created successfully');
      onCreated?.(created);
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
      title="Create New Short Link"
      description="Shorten a URL, add a custom alias, or assign it to a campaign."
      maxWidth="max-w-xl"
    >
      <LinkForm onSubmit={handleSubmit} onCancel={onClose} loading={loading} />
    </Modal>
  );
}
