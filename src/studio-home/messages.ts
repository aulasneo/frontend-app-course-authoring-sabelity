import { defineMessages } from '@edx/frontend-platform/i18n';

const messages = defineMessages({
  headingTitle: {
    id: 'course-authoring.studio-home.heading.title',
    defaultMessage: '{studioShortName} home',
  },
  addNewCourseBtnText: {
    id: 'course-authoring.studio-home.add-new-course.btn.text',
    defaultMessage: 'New course',
  },
  addNewLibraryBtnText: {
    id: 'course-authoring.studio-home.add-new-library.btn.text',
    defaultMessage: 'New library',
  },
  addRolesPermissionsBtnText: {
    id: 'course-authoring.studio-home.add-roles-permissions.btn.text',
    defaultMessage: 'Roles and permissions',
    description: 'Text for the button that links to the Admin Console Roles and Permissions page.',
  },
  homePageLoadFailedMessage: {
    id: 'course-authoring.studio-home.page-load.failed.message',
    defaultMessage: 'Failed to load Studio home. Please try again later.',
  },
  emailStaffBtnText: {
    id: 'course-authoring.studio-home.email-staff.btn.text',
    defaultMessage: 'Email staff to create course',
  },
  defaultSection_1_Title: {
    id: 'course-authoring.studio-home.default-section-1.title',
    defaultMessage: 'Are you staff on an existing {studioShortName} course?',
  },
  defaultSection_1_Description: {
    id: 'course-authoring.studio-home.default-section-1.description',
    defaultMessage: 'The course creator must give you access to the course. Contact the course creator or administrator for the course you are helping to author.',
  },
  defaultSection_2_Title: {
    id: 'course-authoring.studio-home.default-section-2.title',
    defaultMessage: 'Create your first course',
  },
  defaultSection_2_Description: {
    id: 'course-authoring.studio-home.default-section-2.description',
    defaultMessage: 'Your new course is just a click away!',
  },
  btnAddNewCourseText: {
    id: 'course-authoring.studio-home.btn.add-new-course.text',
    defaultMessage: 'Create your first course',
  },
  btnReRunText: {
    id: 'course-authoring.studio-home.btn.re-run.text',
    defaultMessage: 'Re-run course',
  },
  btnDropDownText: {
    id: 'course-authoring.studio-home.btn.dropdown.text',
    defaultMessage: 'Course actions',
  },
  viewLiveBtnText: {
    id: 'course-authoring.studio-home.btn.view-live.text',
    defaultMessage: 'View live',
  },
  organizationTitle: {
    id: 'course-authoring.studio-home.organization.title',
    defaultMessage: 'Organization and library settings',
  },
  organizationLabel: {
    id: 'course-authoring.studio-home.organization.label',
    defaultMessage: 'Show all courses in organization:',
  },
  organizationSubmitBtnText: {
    id: 'course-authoring.studio-home.organization.btn.submit.text',
    defaultMessage: 'Submit',
  },
  organizationInputPlaceholder: {
    id: 'course-authoring.studio-home.organization.input.placeholder',
    defaultMessage: 'For example, MITx',
  },
  organizationInputNoOptions: {
    id: 'course-authoring.studio-home.organization.input.no-options',
    defaultMessage: 'No options',
  },
  addNewCourseBtnText2: {
    id: 'studioHome.addNewCourseBtnText',
    defaultMessage: 'Create course',
  },
  planLimitReachedTitle: {
    id: 'studioHome.planLimitReachedTitle',
    defaultMessage: 'Subscription limit reached',
  },
  planLimitReachedMessage: {
    id: 'studioHome.planLimitReachedMessage',
    defaultMessage: 'Your current subscription allows a maximum of {limit} courses.',
  },
  planLimitReachedMessage2: {
    id: 'studioHome.planLimitReachedMessage2',
    defaultMessage: 'You have currently created {coursesCount} courses.',
  },
  planLimitReachedMessage3: {
    id: 'studioHome.planLimitReachedMessage3',
    defaultMessage: 'Please upgrade your subscription to create new courses.',
  },
  summaryTotalCoursesLabel: {
    id: 'studioHome.summaryTotalCoursesLabel',
    defaultMessage: 'Total courses:',
  },
  summaryCoursesInUseLabel: {
    id: 'studioHome.summaryCoursesInUseLabel',
    defaultMessage: 'Courses in use:',
  },
  summaryAvailableCoursesLabel: {
    id: 'studioHome.summaryAvailableCoursesLabel',
    defaultMessage: 'Available courses:',
  },
  continueBtnText: {
    id: 'studioHome.continueBtnText',
    defaultMessage: 'Continue',
  },
  upgradePlanBtnText: {
    id: 'studioHome.upgradePlanBtnText',
    defaultMessage: 'Upgrade subscription',
  },
  upgradePlanBtn: {
    id: 'studioHome.upgradePlanBtn',
    defaultMessage: 'Subscribe here',
  },
  headingTitle2: {
    id: 'studioHome.headingTitle',
    defaultMessage: 'Course management',
  },
  confirmDeleteTitle: {
    id: 'cardItem.confirmDeleteTitle',
    defaultMessage: 'Delete course',
  },
  confirmDeleteBody: {
    id: 'cardItem.confirmDeleteBody',
    defaultMessage: 'Are you sure you want to delete the course "{displayName}"?',
  },
  confirmDeleteBody2: {
    id: 'cardItem.confirmDeleteBody2',
    defaultMessage: 'This action will remove the following data and cannot be undone.',
  },
  nextConfirmButton: {
    id: 'cardItem.nextConfirmButton',
    defaultMessage: 'Yes, continue',
  },
  finalDeleteTitle: {
    id: 'cardItem.finalDeleteTitle',
    defaultMessage: 'Are you absolutely sure?',
  },
  finalConfirmBody: {
    id: 'cardItem.finalDeleteBody',
    defaultMessage: 'This is your last chance to confirm deletion of the course "{displayName}".',
  },
  confirmDeleteButton: {
    id: 'cardItem.confirmDeleteButton',
    defaultMessage: 'Yes, delete',
  },
  cancelButton: {
    id: 'cardItem.cancelButton',
    defaultMessage: 'Cancel',
  },
  deleteCourseButton: {
    id: 'cardItem.deleteCourseButton',
    defaultMessage: 'Delete course',
  },
  liDetails1: {
    id: 'studio.home.liDetails1',
    defaultMessage: 'Course: "{displayName}".',
  },
  liDetails2: {
    id: 'studio.home.liDetails2',
    defaultMessage: 'Data associated with the course',
  },
  liDetails3: {
    id: 'studio.home.liDetails3',
    defaultMessage: 'Learner history',
  },
  liDetails4: {
    id: 'studio.home.liDetails4',
    defaultMessage: 'Progress information',
  },
  liDetails5: {
    id: 'studio.home.liDetails5',
    defaultMessage: 'Certificates',
  },
});

export default messages;
