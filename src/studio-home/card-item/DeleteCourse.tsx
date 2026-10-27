import React, { useState } from 'react';
import { Button, IconButton, ModalDialog } from '@openedx/paragon';
import { DeleteForever } from '@openedx/paragon/icons';
import { useIntl } from '@edx/frontend-platform/i18n';
import { deleteCourse } from '../service-sabelity';
import messages from '../messages';

const DeleteCourse = ({ courseKey, displayName }: { courseKey: string; displayName: string; }) => {
  const intl = useIntl();
  const [showModal, setShowModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  const handleDeleteClick = () => setShowModal(true);
  const handleCloseModal = () => setShowModal(false);
  const handleOpenConfirmModal = () => {
    setShowModal(false);
    setShowConfirmModal(true);
  };
  const handleCloseConfirmModal = () => setShowConfirmModal(false);
  const handleCloseFeedbackModal = () => setShowFeedbackModal(false);

  const handleConfirmDelete = async () => {
    try {
      await deleteCourse(courseKey || '');
      if (courseKey) {
        setFeedbackMessage(`El curso "${courseKey}" se eliminó correctamente.`);
      } else {
        setFeedbackMessage(`Error al eliminar el curso "${courseKey}" || 'Error desconocido.'`);
      }
    } catch (error: any) {
      console.error('[CardItem] deleteCourse error:', error?.response?.status, error?.response?.data || error);
      setFeedbackMessage(`Error al eliminar el curso "${courseKey}": ${error.message || 'Error desconocido.'}`);
    } finally {
      setShowConfirmModal(false);
      setShowFeedbackModal(true);
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  return (
    <>
      <IconButton
        style={{ fontSize: '27px' }}
        variant="danger"
        iconAs={DeleteForever}
        onClick={handleDeleteClick}
        aria-label={intl.formatMessage(messages.deleteCourseButton)}
        alt={intl.formatMessage(messages.deleteCourseButton)}
      />
      {showModal && (
        <ModalDialog
          className="p-4"
          title={intl.formatMessage(messages.confirmDeleteTitle)}
          isOpen={showModal}
          isOverflowVisible={false}
          onClose={handleCloseModal}
        >
          <ModalDialog.Body>
            <p>{intl.formatMessage(messages.confirmDeleteBody, { displayName })}</p>
            <p>{intl.formatMessage(messages.confirmDeleteBody2, { displayName })}</p>
            <ul>
              <li>{intl.formatMessage(messages.liDetails1, { displayName })}</li>
              <li>{intl.formatMessage(messages.liDetails2)}</li>
              <li>{intl.formatMessage(messages.liDetails3)}</li>
              <li>{intl.formatMessage(messages.liDetails4)}</li>
              <li>{intl.formatMessage(messages.liDetails5)}</li>
            </ul>
          </ModalDialog.Body>
          <ModalDialog.Footer style={{ gap: '2%' }}>
            <Button variant="danger" onClick={handleOpenConfirmModal}>
              {intl.formatMessage(messages.nextConfirmButton)}
            </Button>
            <Button variant="secondary" onClick={handleCloseModal}>
              {intl.formatMessage(messages.cancelButton)}
            </Button>
          </ModalDialog.Footer>
        </ModalDialog>
      )}

      {showConfirmModal && (
        <ModalDialog
          className="p-4"
          title={intl.formatMessage(messages.finalDeleteTitle)}
          isOpen={showConfirmModal}
          isOverflowVisible={false}
          onClose={handleCloseConfirmModal}
        >
          <ModalDialog.Body>
            <p>{intl.formatMessage(messages.finalConfirmBody, { displayName })}</p>
          </ModalDialog.Body>
          <ModalDialog.Footer style={{ gap: '2%' }}>
            <Button variant="danger" onClick={handleConfirmDelete}>
              {intl.formatMessage(messages.confirmDeleteButton)}
            </Button>
            <Button variant="secondary" onClick={handleCloseConfirmModal}>
              {intl.formatMessage(messages.cancelButton)}
            </Button>
          </ModalDialog.Footer>
        </ModalDialog>
      )}

      {showFeedbackModal && (
        <ModalDialog
          className="p-4"
          title="Resultado de la operación"
          isOpen={showFeedbackModal}
          isOverflowVisible={false}
          onClose={handleCloseFeedbackModal}
        >
          <ModalDialog.Body>
            <p>{feedbackMessage}</p>
          </ModalDialog.Body>
          <ModalDialog.Footer>
            <Button variant="primary" onClick={handleCloseFeedbackModal}>
              Aceptar
            </Button>
          </ModalDialog.Footer>
        </ModalDialog>
      )}
    </>
  );
};

export default DeleteCourse;
