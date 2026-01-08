// import React from 'react';
// import { useSelector } from 'react-redux';
// import PropTypes from 'prop-types';
// import { Button, Card } from '@openedx/paragon';
// import { Add as AddIcon } from '@openedx/paragon/icons/es5';
// import { injectIntl, intlShape } from '@edx/frontend-platform/i18n';

// import { getStudioHomeData } from '../../../data/selectors';
// import messages from '../../../messages';

// const ContactAdministrator = ({
//   intl, hasAbilityToCreateCourse, showNewCourseContainer, onClickNewCourse,
// }) => {
//   const { studioShortName } = useSelector(getStudioHomeData);

//   return (
//     <Card variant="muted">
//       <Card.Section
//         title={intl.formatMessage(messages.defaultSection_1_Title, { studioShortName })}
//         className="small"
//       >
//         {intl.formatMessage(messages.defaultSection_1_Description)}
//       </Card.Section>
//       {hasAbilityToCreateCourse && (
//         <>
//           <Card.Divider />
//           <Card.Section
//             className="small"
//             title={intl.formatMessage(messages.defaultSection_2_Title)}
//             actions={(
//               <Button
//                 iconBefore={AddIcon}
//                 variant="outline-primary"
//                 data-testid="contact-admin-create-course"
//                 disabled={!hasAbilityToCreateCourse || showNewCourseContainer}
//                 onClick={onClickNewCourse}
//               >
//                 {intl.formatMessage(messages.btnAddNewCourseText)}
//               </Button>
//             )}
//           >
//             {intl.formatMessage(messages.defaultSection_2_Description)}
//           </Card.Section>
//         </>
//       )}
//     </Card>
//   );
// };

// ContactAdministrator.defaultProps = {
//   hasAbilityToCreateCourse: false,
// };

// ContactAdministrator.propTypes = {
//   intl: intlShape.isRequired,
//   hasAbilityToCreateCourse: PropTypes.bool,
//   showNewCourseContainer: PropTypes.bool.isRequired,
//   onClickNewCourse: PropTypes.func.isRequired,
// };

// export default injectIntl(ContactAdministrator);

import React from 'react';
import { useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import { Button, Card, ModalDialog } from '@openedx/paragon';
import { Add as AddIcon } from '@openedx/paragon/icons/es5';
import { injectIntl, intlShape } from '@edx/frontend-platform/i18n';

import { getStudioHomeData } from '../../../data/selectors';
import messages from '../../../messages';

const ContactAdministrator = ({
  intl,
  hasAbilityToCreateCourse,
  showNewCourseContainer,
  onClickNewCourse,
  planLimit,
  coursesCount,
  availableCourses,
  isSuperuser,
  isAlertVisible,
  setIsAlertVisible,
  handleUpgradePlan,
}) => {
  const { studioShortName } = useSelector(getStudioHomeData);

  const handleClick = () => {
    // Usa availableCourses como fuente de verdad: si no hay cursos disponibles, muestra el modal
    if (!isSuperuser && planLimit > 0 && availableCourses <= 0) {
      setIsAlertVisible(true);
    } else {
      onClickNewCourse();
    }
  };

  return (
    <>
      <Card variant="muted">
        <Card.Section
          title={intl.formatMessage(messages.defaultSection_1_Title, { studioShortName })}
          className="small"
        >
          {intl.formatMessage(messages.defaultSection_1_Description)}
        </Card.Section>
        {hasAbilityToCreateCourse && (
          <>
            <Card.Divider />
            <Card.Section
              className="small"
              title={intl.formatMessage(messages.defaultSection_2_Title)}
              actions={(
                <Button
                  iconBefore={AddIcon}
                  variant="outline-primary"
                  data-testid="contact-admin-create-course"
                  disabled={!hasAbilityToCreateCourse || showNewCourseContainer}
                  onClick={handleClick}
                >
                  {intl.formatMessage(messages.btnAddNewCourseText)}
                </Button>
              )}
            >
              {intl.formatMessage(messages.defaultSection_2_Description)}
            </Card.Section>
          </>
        )}
      </Card>

      <ModalDialog
        isOpen={isAlertVisible}
        title={intl.formatMessage(messages.planLimitReachedTitle)}
        size="medium"
        onClose={() => setIsAlertVisible(false)}
        className="alert-content-plan mt-4"
      >
        <ModalDialog.Body>
          <div className='p-4.5'>
            <h4>
              {intl.formatMessage(messages.planLimitReachedMessage, { limit: planLimit, coursesCount })}
            </h4>
            <p>
              {intl.formatMessage(messages.planLimitReachedMessage2, { limit: planLimit, coursesCount })}
            </p>
            <p>
              {intl.formatMessage(messages.planLimitReachedMessage3)}
            </p>
          </div>
        </ModalDialog.Body>
        <ModalDialog.Footer>
          <Button className="mr-3" variant="primary" onClick={handleUpgradePlan}>
            {intl.formatMessage(messages.upgradePlanBtn)}
          </Button>
          <Button variant="primary" onClick={() => setIsAlertVisible(false)}>
            {intl.formatMessage(messages.cancelButton)}
          </Button>
        </ModalDialog.Footer>
      </ModalDialog>
    </>
  );
};

ContactAdministrator.defaultProps = {
  hasAbilityToCreateCourse: false,
};

ContactAdministrator.propTypes = {
  intl: intlShape.isRequired,
  hasAbilityToCreateCourse: PropTypes.bool,
  showNewCourseContainer: PropTypes.bool.isRequired,
  onClickNewCourse: PropTypes.func.isRequired,
  planLimit: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  coursesCount: PropTypes.number.isRequired,
  availableCourses: PropTypes.number.isRequired,
  isSuperuser: PropTypes.bool.isRequired,
  isAlertVisible: PropTypes.bool.isRequired,
  setIsAlertVisible: PropTypes.func.isRequired,
  handleUpgradePlan: PropTypes.func.isRequired,
};

export default injectIntl(ContactAdministrator);
