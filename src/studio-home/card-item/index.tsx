import React, { useState } from 'react';
import { useSelector } from 'react-redux';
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
import { useIntl } from '@edx/frontend-platform/i18n';
import { getConfig } from '@edx/frontend-platform';
import { Link } from 'react-router-dom';

import { getWaffleFlags } from '../../data/selectors';
import { COURSE_CREATOR_STATES } from '../../constants';
import { getStudioHomeData } from '../data/selectors';
import messages from '../messages';
import { trimSlashes } from './utils';
import { deleteCourse } from '../service-sabelity';

interface BaseProps {
  displayName: string;
  org: string;
  number: string;
  run?: string;
  lmsLink?: string | null;
  rerunLink?: string | null;
  courseKey?: string;
  isLibraries?: boolean;
  isPaginated?: boolean;
  planLimit?: number;
}

type Props = BaseProps & (
  { path: string, url?: never } |
  { url: string, path?: never }
);

const CardItem: React.FC<Props> = ({
  displayName,
  lmsLink = '',
  rerunLink = '',
  org,
  number,
  run = '',
  isLibraries = false,
  courseKey = '',
  isPaginated = false,
  path,
  url,
  planLimit = 0,
}) => {
  const intl = useIntl();
  const {
    allowCourseReruns,
    courseCreatorStatus,
    rerunCreatorStatus,
    coursesCount,
  } = useSelector(getStudioHomeData);
  const waffleFlags = useSelector(getWaffleFlags);

  const destinationUrl: string = path ?? (
    waffleFlags.useNewCourseOutlinePage && !isLibraries
      ? url
      : new URL(url!, getConfig().STUDIO_BASE_URL).toString()
  );
  const subtitle = isLibraries ? `${org} / ${number}` : `${org} / ${number} / ${run}`;
  const readOnlyItem = !(lmsLink || rerunLink || url || path);
  const showActions = !(readOnlyItem || isLibraries);
  const isShowRerunLink = allowCourseReruns
    && rerunCreatorStatus
    && courseCreatorStatus === COURSE_CREATOR_STATES.granted
    && (planLimit <= 0 || coursesCount < planLimit);
  const hasDisplayName = (displayName ?? '').trim().length ? displayName : courseKey;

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
      <Card className="card-item">
        <Card.Header
          size="sm"
          title={!readOnlyItem ? (
            <Link className="card-item-title" to={destinationUrl}>
              {hasDisplayName}
            </Link>
          ) : (
            <span className="card-item-title">{displayName}</span>
          )}
          subtitle={subtitle}
          actions={showActions && (
            <>
              {isPaginated ? (
                <Dropdown>
                  <Dropdown.Toggle
                    as={IconButton}
                    iconAs={MoreHoriz}
                    variant="primary"
                    data-testid="toggle-dropdown"
                  />
                  <Dropdown.Menu>
                    {isShowRerunLink ? (
                      <Dropdown.Item as={Link} to={rerunLink ?? ''}>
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
                  {isShowRerunLink && (
                    <Hyperlink
                      className="small"
                      destination={trimSlashes(rerunLink ?? '')}
                      key={`action-row-rerunLink-${courseKey}`}
                    >
                      {intl.formatMessage(messages.btnReRunText)}
                    </Hyperlink>
                  )}
                  <Hyperlink
                    className="small ml-3"
                    destination={lmsLink ?? ''}
                    key={`action-row-lmsLink-${courseKey}`}
                  >
                    {intl.formatMessage(messages.viewLiveBtnText)}
                  </Hyperlink>
                </ActionRow>
              )}
              <IconButton
                style={{ fontSize: '27px' }}
                variant="danger"
                iconAs={DeleteForever}
                onClick={handleDeleteClick}
                aria-label={intl.formatMessage(messages.deleteCourseButton)}
                alt={intl.formatMessage(messages.deleteCourseButton)}
              />
            </>
          )}
        />
      </Card>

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

export default CardItem;
