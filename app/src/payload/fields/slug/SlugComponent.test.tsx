import { fireEvent, render, screen } from '@testing-library/react';
import type { FormState } from 'payload';
import type { ComponentProps } from 'react';
import { SlugComponent } from './SlugComponent';

const mockDispatchFields = jest.fn();
const mockSetValue = jest.fn();
let mockFields: FormState;

jest.mock('@payloadcms/ui', () => ({
  Button: ({ children, onClick }: ComponentProps<'button'>) => (
    <button type="button" onClick={onClick}>
      {children}
    </button>
  ),
  FieldLabel: () => null,
  TextInput: () => null,
  useField: () => ({ value: mockFields.slug.value, setValue: mockSetValue }),
  useForm: () => ({
    dispatchFields: mockDispatchFields,
    getField: (path: string) => mockFields[path],
    setModified: jest.fn(),
  }),
  useFormFields: (select: (form: [FormState]) => unknown) => select([mockFields]),
}));

const renderSlug = () =>
  render(
    <form>
      <input aria-label="Title" name="title" />
      <SlugComponent
        field={{ name: 'slug', type: 'text' }}
        path="slug"
        fieldToUse="title"
        checkboxFieldPath="slugLock"
      />
    </form>,
  );

describe('SlugComponent', () => {
  beforeEach(() => {
    mockFields = {
      title: { value: 'Ty', isModified: true },
      slug: { value: 'old-slug', initialValue: 'old-slug' },
      slugLock: { value: true },
    };
  });

  it('updates the slug on blur without clearing Payload’s modified flag on Title', () => {
    renderSlug();
    const title = screen.getByRole('textbox', { name: 'Title' });
    fireEvent.input(title, { target: { value: 'Ty' } });
    expect(mockDispatchFields).not.toHaveBeenCalled();
    expect(mockSetValue).not.toHaveBeenCalled();

    fireEvent.focusOut(title);
    expect(mockDispatchFields).toHaveBeenCalledTimes(1);
    expect(mockDispatchFields).toHaveBeenCalledWith({
      type: 'UPDATE_MANY',
      formState: { slug: { value: 'ty', initialValue: 'old-slug', isModified: true } },
    });
  });

  it('leaves the manual slug alone when Title loses focus while unlocked', () => {
    mockFields.slugLock.value = false;
    renderSlug();
    const title = screen.getByRole('textbox', { name: 'Title' });
    fireEvent.input(title, { target: { value: 'Ty' } });
    fireEvent.focusOut(title);

    expect(mockDispatchFields).not.toHaveBeenCalled();
    expect(mockSetValue).not.toHaveBeenCalled();
  });

  it.each([null, undefined])('locks and clears the slug together when Title is %s', (title) => {
    mockFields.title.value = title;
    mockFields.slugLock.value = false;
    renderSlug();

    fireEvent.click(screen.getByRole('button', { name: 'Lock' }));
    expect(mockDispatchFields).toHaveBeenCalledTimes(1);
    expect(mockDispatchFields).toHaveBeenCalledWith({
      type: 'UPDATE_MANY',
      formState: {
        slug: { value: '', initialValue: 'old-slug', isModified: true },
        slugLock: { value: true, isModified: true },
      },
    });
  });
});
