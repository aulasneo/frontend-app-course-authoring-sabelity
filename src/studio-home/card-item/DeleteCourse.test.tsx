import { fireEvent, initializeMocks, render, screen, waitFor } from '@src/testUtils';
import { deleteCourse } from '../service-sabelity';
import DeleteCourse from './DeleteCourse';

jest.mock('../service-sabelity', () => ({ deleteCourse: jest.fn() }));

const mockedDeleteCourse = jest.mocked(deleteCourse);

describe('Sabelity course deletion', () => {
  beforeEach(() => {
    initializeMocks();
    jest.useFakeTimers();
    mockedDeleteCourse.mockReset();
  });
  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('requires both confirmations before deleting the selected course', async () => {
    mockedDeleteCourse.mockResolvedValue({});
    render(<DeleteCourse courseKey="course-v1:org+number+run" displayName="My course" />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete course' }));
    expect(mockedDeleteCourse).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Yes, continue' }));
    expect(mockedDeleteCourse).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete' }));
    await waitFor(() => expect(mockedDeleteCourse).toHaveBeenCalledWith('course-v1:org+number+run'));
    expect(await screen.findByText(/se eliminó correctamente/)).toBeInTheDocument();
  });

  it('does not delete when the user cancels', () => {
    render(<DeleteCourse courseKey="course-v1:org+number+run" displayName="My course" />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete course' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(mockedDeleteCourse).not.toHaveBeenCalled();
  });
});
