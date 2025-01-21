import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import {
  Button,
  Card,
  Hyperlink,
  Dropdown,
  IconButton,
  ActionRow,
  ModalDialog,
} from '@openedx/paragon';
import { DeleteForever, MoreHoriz } from '@openedx/paragon/icons';
import { injectIntl, intlShape } from '@edx/frontend-platform/i18n';
import { getConfig } from '@edx/frontend-platform';
import { getAuthenticatedHttpClient } from '@edx/frontend-platform/auth';
import { COURSE_CREATOR_STATES } from '../../constants';
import { getStudioHomeData } from '../data/selectors';
import messages from '../messages';
import { trimSlashes } from './utils';

const CardItem = ({
  intl,
  displayName,
  lmsLink,
  rerunLink,
  org,
  number,
  run,
  isLibraries,
  courseKey,
  isPaginated,
  url,
  planLimit,
}) => {
  const {
    allowCourseReruns,
    courseCreatorStatus,
    rerunCreatorStatus,
    coursesCount,
  } = useSelector(getStudioHomeData);

  const [showModal, setShowModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  const handleDeleteClick = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleOpenConfirmModal = () => {
    setShowModal(false);
    setShowConfirmModal(true);
  };

  const handleCloseConfirmModal = () => {
    setShowConfirmModal(false);
  };

  const handleCloseFeedbackModal = () => {
    setShowFeedbackModal(false);
  };

  // const handleConfirmDelete = async () => {
  //   const deleteUrl = `${getConfig().STUDIO_BASE_URL}/api/v1/courses/${courseKey}/delete/`;
  //   try {
  //     const response = await fetch(deleteUrl, {
  //       method: 'GET',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       credentials: 'include'
  //     });

  //     if (response.ok) {
  //       setFeedbackMessage(`El curso con clave "${courseKey}" se eliminó correctamente.`);
  //     } else {
  //       const errorText = await response.text();
  //       setFeedbackMessage(`Error al eliminar el curso: ${errorText || 'Error desconocido.'}`);
  //     }
  //   } catch (error) {
  //     setFeedbackMessage(`Error al eliminar el curso: ${error.message || 'Error desconocido.'}`);
  //   } finally {
  //     setShowConfirmModal(false); 
  //     setShowFeedbackModal(true);
  //   }
  // };

  const handleConfirmDelete = async () => {
  const deleteUrl = `${getConfig().STUDIO_BASE_URL}/api/v1/courses/${courseKey}/delete/`;
  try {
    const httpClient = getAuthenticatedHttpClient();
    const response = await httpClient.get(deleteUrl);

    if (response.status === 204) {
      setFeedbackMessage(`El curso con clave "${courseKey}" se eliminó correctamente.`);
    } else {
      const errorText = await response.text();
      setFeedbackMessage(`Error al eliminar el curso: ${errorText || 'Error desconocido.'}`);
    }
  } catch (error) {
    setFeedbackMessage(`Error al eliminar el curso: ${error.message || 'Error desconocido.'}`);
  } finally {
    setShowConfirmModal(false);
    setShowFeedbackModal(true);
  }
};

  const courseUrl = () => new URL(url, getConfig().STUDIO_BASE_URL);
  const subtitle = isLibraries ? `${org} / ${number}` : `${org} / ${number} / ${run}`;
  const readOnlyItem = !(lmsLink || rerunLink || url);
  const showActions = !(readOnlyItem || isLibraries);

  const isShowRerunLink =
    allowCourseReruns &&
    rerunCreatorStatus &&
    courseCreatorStatus === COURSE_CREATOR_STATES.granted &&
    coursesCount < planLimit;

  const hasDisplayName = displayName.trim().length ? displayName : courseKey;

  return (
    <>
      <Card className="card-item">
        <Card.Header
          size="sm"
          title={
            !readOnlyItem ? (
              <Hyperlink
                className="card-item-title"
                destination={courseUrl().toString()}
              >
                {hasDisplayName}
              </Hyperlink>
            ) : (
              <span className="card-item-title">{displayName}</span>
            )
          }
          subtitle={subtitle}
          actions={
            <>
              {showActions && (
                isPaginated ? (
                  <Dropdown>
                    <Dropdown.Toggle
                      as={IconButton}
                      iconAs={MoreHoriz}
                      variant="primary"
                      data-testid="toggle-dropdown"
                    />
                    <Dropdown.Menu>
                      {isShowRerunLink ? (
                        <Dropdown.Item href={trimSlashes(rerunLink)}>
                          {messages.btnReRunText.defaultMessage}
                        </Dropdown.Item>
                      ) : (
                        <Dropdown.Item disabled>
                          {messages.btnReRunText.defaultMessage}
                        </Dropdown.Item>
                      )}
                      <Dropdown.Item href={lmsLink}>
                        {intl.formatMessage(messages.viewLiveBtnText)}
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown>
                ) : (
                  <ActionRow>
                    {isShowRerunLink ? (
                      <Hyperlink
                        className="small"
                        destination={trimSlashes(rerunLink)}
                        key={`action-row-rerunLink-${courseKey}`}
                      >
                        {intl.formatMessage(messages.btnReRunText)}
                      </Hyperlink>
                    ) : (
                      <span className="small text-muted">
                        {intl.formatMessage(messages.btnReRunText)}
                      </span>
                    )}
                    <Hyperlink
                      className="small ml-3"
                      destination={lmsLink}
                      key={`action-row-lmsLink-${courseKey}`}
                    >
                      {intl.formatMessage(messages.viewLiveBtnText)}
                    </Hyperlink>
                  </ActionRow>
                )
              )}
              <IconButton
                style={{ fontSize: '27px' }}
                variant="danger"
                iconAs={DeleteForever}
                onClick={handleDeleteClick}
                aria-label="Delete Course"
              />
            </>
          }
        />
      </Card>

      {/* Modal de confirmación */}
      {showModal && (
        <ModalDialog
          className="p-4"
          title={intl.formatMessage(messages.confirmDeleteTitle)}
          isOpen={showModal}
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

      {/* Modal final de eliminación */}
      {showConfirmModal && (
        <ModalDialog
          className="p-4"
          title={intl.formatMessage(messages.finalDeleteTitle)}
          isOpen={showConfirmModal}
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

      {/* Modal de retroalimentación */}
      {showFeedbackModal && (
        <ModalDialog
          className="p-4"
          title="Resultado de la operación"
          isOpen={showFeedbackModal}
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

CardItem.defaultProps = {
  isLibraries: false,
  isPaginated: false,
  courseKey: '',
  rerunLink: '',
  lmsLink: '',
  run: '',
};

CardItem.propTypes = {
  intl: intlShape.isRequired,
  displayName: PropTypes.string.isRequired,
  lmsLink: PropTypes.string,
  rerunLink: PropTypes.string,
  org: PropTypes.string.isRequired,
  run: PropTypes.string,
  number: PropTypes.string.isRequired,
  url: PropTypes.string.isRequired,
  isLibraries: PropTypes.bool,
  courseKey: PropTypes.string,
  isPaginated: PropTypes.bool,
  planLimit: PropTypes.string.isRequired,
};

export default injectIntl(CardItem);
