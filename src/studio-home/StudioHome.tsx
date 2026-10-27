import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Container,
  Icon,
  Layout,
  MailtoLink,
  ModalDialog,
  Row,
} from '@openedx/paragon';
import { Add as AddIcon, Error, ManageAccounts } from '@openedx/paragon/icons';
import { useIntl } from '@edx/frontend-platform/i18n';
import { getConfig } from '@edx/frontend-platform';
import { StudioFooterSlot } from '@edx/frontend-component-footer';
import { useLocation, useNavigate } from 'react-router-dom';

import { useWaffleFlags } from '@src/data/apiHooks';
import Loading from '../generic/Loading';
import InternetConnectionAlert from '../generic/internet-connection-alert';
import Header from '../header';
import SubHeader from '../generic/sub-header/SubHeader';
import HomeSidebar from './home-sidebar';
import TabsSection from './tabs-section';
import OrganizationSection from './organization-section';
import VerifyEmailLayout from './verify-email-layout';
import CreateNewCourseForm from './create-new-course-form';
import messages from './messages';
import { useStudioHome } from './hooks';
import AlertMessage from '../generic/alert-message';
import { getUserInventory } from './service-sabelity';

const getCookieValue = (name: string): string | null => {
  const cookies = document.cookie.split(';');

  for (let i = 0; i < cookies.length; i += 1) {
    const cookie = cookies[i].trim();
    if (cookie.startsWith(`${name}=`)) {
      return cookie.substring(name.length + 1);
    }
  }

  return null;
};

const isCurrentUserSuperuser = (): boolean => {
  const jwtToken = getCookieValue('edx-jwt-cookie-header-payload');
  if (!jwtToken) {
    return false;
  }

  try {
    const payload = jwtToken.split('.')[1];
    const decodedPayload = JSON.parse(atob(payload));
    return !!decodedPayload.superuser;
  } catch (error) {
    console.error('Error decoding JWT token:', error);
    return false;
  }
};

const StudioHome = () => {
  const intl = useIntl();
  const location = useLocation();
  const navigate = useNavigate();
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [planLimit, setPlanLimit] = useState<number>(0);
  const [availableCourses, setAvailableCourses] = useState<number>(0);
  const [assignedCoursesCount, setAssignedCoursesCount] = useState<number>(0);
  const [inventoryLoaded, setInventoryLoaded] = useState(false);

  const {
    isLoadingPage,
    isFailedLoadingPage,
    studioHomeData,
    isShowProcessing,
    anyQueryIsFailed,
    isShowEmailStaff,
    anyQueryIsPending,
    showNewCourseContainer,
    isShowOrganizationDropdown,
    hasAbilityToCreateNewCourse,
    isFiltered,
    setShowNewCourseContainer,
    librariesV1Enabled,
    librariesV2Enabled,
  } = useStudioHome();

  const waffleFlags = useWaffleFlags();
  const isAuthzEnabled = waffleFlags?.enableAuthzCourseAuthoring ?? false;
  const adminConsoleUrl = `${getConfig().ADMIN_CONSOLE_URL}/authz`;

  const v1LibraryTab = librariesV1Enabled && location?.pathname.split('/').pop() === 'libraries-v1';
  const showV2LibraryURL = librariesV2Enabled && !v1LibraryTab;

  const isSuperuser = useMemo(() => isCurrentUserSuperuser(), []);
  const hasSubscription = planLimit > 0;

  const {
    userIsActive,
    studioShortName,
    studioRequestEmail,
    showNewLibraryButton,
    showNewLibraryV2Button,
  } = studioHomeData;

  const handleUpgradePlan = useCallback(() => {
    const redirectUpgradePlan = getConfig().SABELITY_URL;
    if (redirectUpgradePlan) {
      window.location.href = redirectUpgradePlan;
    } else {
      console.error('Redirect URL is undefined');
    }
  }, []);

  useEffect(() => {
    const fetchUserInventory = async () => {
      try {
        const inventory = await getUserInventory();
        setPlanLimit(inventory?.totalCourses || 0);
        setAssignedCoursesCount(inventory?.assignedCoursesCount || 0);
        setAvailableCourses(inventory?.availableCourses || 0);
      } catch (error) {
        console.error('Error fetching user inventory:', error);
        setPlanLimit(0);
        setAssignedCoursesCount(0);
        setAvailableCourses(0);
      }

      setInventoryLoaded(true);
    };

    fetchUserInventory();
  }, []);

  useEffect(() => {
    if (!isSuperuser && inventoryLoaded && planLimit === 0) {
      handleUpgradePlan();
    }
  }, [handleUpgradePlan, inventoryLoaded, isSuperuser, planLimit]);

  useEffect(() => {
    if (!isSuperuser && inventoryLoaded && planLimit > 0 && availableCourses <= 0) {
      setIsAlertVisible(true);
    }
  }, [availableCourses, inventoryLoaded, isSuperuser, planLimit]);

  const reachedLimit = !isSuperuser && planLimit > 0 && availableCourses <= 0;
  const handleNewCourse = useCallback(() => {
    if (reachedLimit) {
      setIsAlertVisible(true);
    } else {
      setShowNewCourseContainer(true);
    }
  }, [reachedLimit, setShowNewCourseContainer]);

  const getHeaderButtons = useCallback(() => {
    const headerButtons: JSX.Element[] = [];

    if (isFailedLoadingPage || !userIsActive) {
      return headerButtons;
    }

    if (isShowEmailStaff) {
      headerButtons.push(
        <MailtoLink to={studioRequestEmail}>{intl.formatMessage(messages.emailStaffBtnText)}</MailtoLink>,
      );
    }

    if (isAuthzEnabled && getConfig().ADMIN_CONSOLE_URL) {
      headerButtons.push(
        <div className="border-right mr-3 pr-4 py-2">
          <Button
            as="a"
            href={adminConsoleUrl}
            variant="primary"
            iconBefore={ManageAccounts}
            size="sm"
            target="_blank"
          >
            {intl.formatMessage(messages.addRolesPermissionsBtnText)}
          </Button>
        </div>,
      );
    }

    if (hasAbilityToCreateNewCourse) {
      headerButtons.push(
        <Button
          variant="outline-primary"
          iconBefore={AddIcon}
          size="sm"
          disabled={showNewCourseContainer}
          onClick={handleNewCourse}
        >
          {intl.formatMessage(messages.addNewCourseBtnText)}
        </Button>,
      );
    }

    if ((showNewLibraryButton && !showV2LibraryURL) || (showV2LibraryURL && showNewLibraryV2Button)) {
      const newLibraryClick = () => {
        if (showV2LibraryURL) {
          navigate('/library/create');
        } else {
          navigate('/libraries-v1/create');
        }
      };

      headerButtons.push(
        <Button
          variant="outline-primary"
          iconBefore={AddIcon}
          size="sm"
          onClick={() => {
            if (reachedLimit) {
              setIsAlertVisible(true);
            } else {
              newLibraryClick();
            }
          }}
        >
          {intl.formatMessage(messages.addNewLibraryBtnText)}
        </Button>,
      );
    }

    return headerButtons;
  }, [
    userIsActive,
    isFailedLoadingPage,
    isAuthzEnabled,
    adminConsoleUrl,
    isShowEmailStaff,
    studioRequestEmail,
    intl,
    hasAbilityToCreateNewCourse,
    showNewCourseContainer,
    handleNewCourse,
    showNewLibraryButton,
    showV2LibraryURL,
    showNewLibraryV2Button,
    navigate,
    reachedLimit,
  ]);

  const headerButtons = userIsActive ? getHeaderButtons() : [];
  if (isLoadingPage && !isFiltered) {
    return <Loading />;
  }

  const getMainBody = () => {
    if (isFailedLoadingPage) {
      return (
        <AlertMessage
          variant="danger"
          description={
            <Row className="m-0 align-items-center">
              <Icon src={Error} className="text-danger-500 mr-1" />
              <span>{intl.formatMessage(messages.homePageLoadFailedMessage)}</span>
            </Row>
          }
        />
      );
    }
    if (!userIsActive) {
      return <VerifyEmailLayout />;
    }
    return (
      <Layout
        lg={[{ span: 9 }, { span: 3 }]}
        md={[{ span: 9 }, { span: 3 }]}
        sm={[{ span: 9 }, { span: 3 }]}
        xs={[{ span: 9 }, { span: 3 }]}
        xl={[{ span: 9 }, { span: 3 }]}
      >
        <Layout.Element>
          <section>
            {showNewCourseContainer && (
              <CreateNewCourseForm handleOnClickCancel={() => setShowNewCourseContainer(false)} />
            )}
            {isShowOrganizationDropdown && <OrganizationSection />}
            <TabsSection
              showNewCourseContainer={showNewCourseContainer}
              onClickNewCourse={handleNewCourse}
              isShowProcessing={Boolean(isShowProcessing) && !isFiltered}
              librariesV1Enabled={librariesV1Enabled}
              librariesV2Enabled={librariesV2Enabled}
              canRerunCourse={isSuperuser || availableCourses > 0}
            />
          </section>
        </Layout.Element>
        <Layout.Element>
          <HomeSidebar />
        </Layout.Element>
      </Layout>
    );
  };

  return (
    <>
      <Header isHiddenMainMenu />
      <Container size="xl" className="p-4 mt-3">
        <section className="mb-4">
          <article className="studio-home-sub-header">
            <section>
              <SubHeader
                title={intl.formatMessage(messages.headingTitle, { studioShortName: studioShortName || 'Studio' })}
                headerActions={headerButtons}
              />
              <div className="mt-3 mb-2 p-3 border rounded bg-light-100 box-shadow-centered-1">
                <div className="d-flex justify-content-between align-items-center mb-2 small">
                  <div>
                    <strong>{intl.formatMessage(messages.summaryTotalCoursesLabel)}</strong> {planLimit}
                    <span className="ml-3">
                      <strong>{intl.formatMessage(messages.summaryCoursesInUseLabel)}</strong> {assignedCoursesCount}
                    </span>
                    <span className="ml-3 text-success">
                      <strong>{intl.formatMessage(messages.summaryAvailableCoursesLabel)}</strong> {availableCourses}
                    </span>
                  </div>
                  <Button variant="outline-primary" size="sm" onClick={handleUpgradePlan}>
                    {hasSubscription
                      ? intl.formatMessage(messages.upgradePlanBtnText)
                      : intl.formatMessage(messages.upgradePlanBtn)}
                  </Button>
                </div>
                <div className="progress" style={{ height: '6px' }}>
                  <div
                    className="progress-bar bg-primary"
                    role="progressbar"
                    style={{ width: `${planLimit > 0 ? Math.min(100, (assignedCoursesCount / planLimit) * 100) : 0}%` }}
                    aria-valuenow={planLimit > 0 ? (assignedCoursesCount / planLimit) * 100 : 0}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  />
                </div>
              </div>
              <ModalDialog
                isOpen={isAlertVisible}
                title={intl.formatMessage(messages.planLimitReachedTitle)}
                size="md"
                isOverflowVisible={false}
                onClose={() => setIsAlertVisible(false)}
                className="alert-content-plan mt-4"
              >
                <ModalDialog.Body>
                  <div className="p-4.5">
                    <h4>
                      {intl.formatMessage(messages.planLimitReachedMessage, { limit: planLimit })}
                    </h4>
                    <p>
                      {intl.formatMessage(messages.planLimitReachedMessage2, { coursesCount: assignedCoursesCount })}
                    </p>
                    <p>{intl.formatMessage(messages.planLimitReachedMessage3)}</p>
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
            </section>
          </article>
          {getMainBody()}
        </section>
      </Container>
      <div className="alert-toast">
        <InternetConnectionAlert
          isFailed={anyQueryIsFailed}
          isQueryPending={anyQueryIsPending}
        />
      </div>
      <StudioFooterSlot />
    </>
  );
};

export default StudioHome;
