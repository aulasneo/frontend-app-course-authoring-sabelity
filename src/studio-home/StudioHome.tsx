import React, { useCallback, useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Button,
  Container,
  Icon,
  Layout,
  MailtoLink,
  ModalDialog,
  Row,
} from '@openedx/paragon';
import { Add as AddIcon, Error } from '@openedx/paragon/icons';
import { useIntl } from '@edx/frontend-platform/i18n';
import { StudioFooter } from '@edx/frontend-component-footer';
import { getConfig } from '@edx/frontend-platform';
import { useLocation, useNavigate } from 'react-router-dom';
import { getAuthenticatedUser } from '@edx/frontend-platform/auth';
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
import { getStudioHomeData } from './data/selectors';
import { getUserInventory } from './service-sabelity';

const StudioHome = () => {
  const intl = useIntl();
  const location = useLocation();
  const navigate = useNavigate();
  const [isAlertVisible, setIsAlertVisible] = useState(false);

  const isPaginationCoursesEnabled = getConfig().ENABLE_HOME_PAGE_COURSE_API_V2;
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

  const v1LibraryTab = librariesV1Enabled && location?.pathname.split('/').pop() === 'libraries-v1';
  const showV2LibraryURL = librariesV2Enabled && !v1LibraryTab;

  const {
    userIsActive,
    studioShortName,
    studioRequestEmail,
    showNewLibraryButton,
    showNewLibraryV2Button,
  } = studioHomeData;

  const { coursesCount } = useSelector(getStudioHomeData);
  const [planLimit, setPlanLimit] = useState<number>(0);
  const [availableCourses, setAvailableCourses] = useState<number>(0);
  const [assignedCoursesCount, setAssignedCoursesCount] = useState<number>(0);
  const [inventoryLoaded, setInventoryLoaded] = useState<boolean>(false);
  const user = getAuthenticatedUser();
  const hasSubscription = planLimit > 0;

  useEffect(() => {
    const fetchUserInventory = async () => {
      try {
        const inventory = await getUserInventory();
        console.log('[StudioHome] User inventory:', inventory);
        // planLimit = totalCourses desde el inventario (cursos totales del plan)
        setPlanLimit(inventory.totalCourses || 0);
        // assignedCoursesCount = cursos ya creados por el usuario (instructor)
        setAssignedCoursesCount(inventory.assignedCoursesCount || 0);
        console.log('[StudioHome] Assigned courses count:', inventory.assignedCoursesCount);
        // availableCourses = totalCourses - assignedCoursesCount (ya viene calculado del backend)
        setAvailableCourses(inventory.availableCourses || 0);
      } catch (error: any) {
        console.error('Error fetching user inventory:', error);
        // Si no tiene suscripción activa u otro error, establecer límites en 0
        setPlanLimit(0);
        setAssignedCoursesCount(0);
        setAvailableCourses(0);
        
      }
      setInventoryLoaded(true);
    };
    fetchUserInventory();
  }, []);

  const getCookieValue = (name) => {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.startsWith(name + '=')) {
        return cookie.substring(name.length + 1);
      }
    }
    return null;
  };

  const jwtToken = getCookieValue('edx-jwt-cookie-header-payload');

  let isSuperuser = false;
  if (jwtToken) {
    try {
      const payload = jwtToken.split('.')[1];
      const decodedPayload = JSON.parse(atob(payload));
      isSuperuser = decodedPayload.superuser;
    } catch (error) {
      console.error('Error decoding JWT token:', error);
    }
  }

   useEffect(() => {
     // Solo redirigir cuando ya sabemos el resultado real del inventario
     if (!isSuperuser && inventoryLoaded && planLimit === 0) {
       handleUpgradePlan();
     }
   }, [planLimit, isSuperuser, inventoryLoaded]);

  useEffect(() => {
    // Mostrar alerta de límite alcanzado en función del inventario (sin cursos disponibles)
    if (!isSuperuser && inventoryLoaded && planLimit > 0 && availableCourses <= 0) {
      setIsAlertVisible(true);
    }
  }, [availableCourses, planLimit, isSuperuser, inventoryLoaded]);

  const handleUpgradePlan = () => {
    const redirectUpgradePlan = `${getConfig().SABELITY_URL}`;
    if (redirectUpgradePlan) {
      window.location.href = redirectUpgradePlan;
    } else {
      console.error('Redirect URL is undefined');
    }
  };

  const getHeaderButtons = useCallback(() => {
    const headerButtons: JSX.Element[] = [];

    if (isFailedLoadingPage || !userIsActive) {
      return headerButtons;
    }

    if (isShowEmailStaff) {
      headerButtons.push(
        <MailtoLink to={studioRequestEmail}>
          {intl.formatMessage(messages.emailStaffBtnText)}
        </MailtoLink>,
      );
    }

    const reachedLimit = !isSuperuser && planLimit > 0 && availableCourses <= 0;

    if (hasAbilityToCreateNewCourse) {
      headerButtons.push(
        <Button
          variant="outline-primary"
          iconBefore={AddIcon}
          size="sm"
          onClick={() => {
            if (reachedLimit) {
              setIsAlertVisible(true);
            } else {
              setShowNewCourseContainer(true);
            }
          }}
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
          // Studio home library for legacy libraries
          window.open(`${getConfig().STUDIO_BASE_URL}/home_library`);
        }
      };

      headerButtons.push(
        <Button
          variant="outline-primary"
          iconBefore={AddIcon}
          size="sm"
          data-testid="new-library-button"
          onClick={() => {
            if (reachedLimit) {
              setIsAlertVisible(true);
            } else {
              newLibraryClick()
            }
          }}
        >
          {intl.formatMessage(messages.addNewLibraryBtnText)}
        </Button>,
      );
    }
    return headerButtons;
  }, [
    location,
    userIsActive,
    isFailedLoadingPage,
    hasAbilityToCreateNewCourse,
    showNewLibraryButton,
    showNewLibraryV2Button,
    showV2LibraryURL,
    isSuperuser,
    planLimit,
    availableCourses,
    setShowNewCourseContainer,
    studioRequestEmail,
  ]);

  const headerButtons = userIsActive ? getHeaderButtons() : [];
  if (isLoadingPage && !isFiltered) {
    return (<Loading />);
  }

  const getMainBody = () => {
    if (isFailedLoadingPage) {
      return (
        <AlertMessage
          variant="danger"
          description={(
            <Row className="m-0 align-items-center">
              <Icon src={Error} className="text-danger-500 mr-1" />
              <span>{intl.formatMessage(messages.homePageLoadFailedMessage)}</span>
            </Row>
          )}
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
              onClickNewCourse={() => setShowNewCourseContainer(true)}
              isShowProcessing={isShowProcessing && !isFiltered}
              isPaginationCoursesEnabled={isPaginationCoursesEnabled}
              librariesV1Enabled={librariesV1Enabled}
              librariesV2Enabled={librariesV2Enabled}
              planLimit={planLimit}
              isSuperuser={isSuperuser}
              isAlertVisible={isAlertVisible}
              setIsAlertVisible={setIsAlertVisible}
              handleUpgradePlan={handleUpgradePlan}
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
              {/* Barra de resumen de cursos según suscripción */}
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
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={handleUpgradePlan}
                  >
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
                size="medium"
                onClose={() => setIsAlertVisible(false)}
                className="alert-content-plan mt-4"
              >
                <ModalDialog.Body>
                  <div className='p-4.5'>
                    <h4>
                      {intl.formatMessage(messages.planLimitReachedMessage, { limit: planLimit })}
                    </h4>
                    <p>
                      {intl.formatMessage(messages.planLimitReachedMessage2, { coursesCount: assignedCoursesCount })}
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
      <StudioFooter />
    </>
  );
};

export default StudioHome;
