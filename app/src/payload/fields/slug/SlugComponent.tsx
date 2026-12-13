'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import type { FormState, TextFieldClientProps } from 'payload';

import { useField, Button, TextInput, FieldLabel, useFormFields, useForm } from '@payloadcms/ui';

import { formatSlug } from './formatSlug';
import './index.scss';

type SlugComponentProps = {
  fieldToUse: string;
  checkboxFieldPath: string;
} & TextFieldClientProps;

export const SlugComponent: React.FC<SlugComponentProps> = ({
  field,
  fieldToUse,
  checkboxFieldPath: checkboxFieldPathFromProps,
  path,
  readOnly: readOnlyFromProps,
}) => {
  const { label } = field;
  const containerRef = useRef<HTMLDivElement>(null);
  const slugPath = path || field.name;
  const parentPath = slugPath.slice(0, slugPath.lastIndexOf('.') + 1);
  const checkboxFieldPath = `${parentPath}${checkboxFieldPathFromProps}`;
  const sourcePath = `${parentPath}${fieldToUse}`;

  const { value, setValue } = useField<string>({ path: slugPath });
  const { dispatchFields, getField, setModified } = useForm();
  const isLocked = useFormFields(([fields]) => fields[checkboxFieldPath]?.value === true);

  const updateSlugFields = useCallback(
    ({ sourceValue, lock }: { sourceValue?: string; lock?: boolean }) => {
      const formState: FormState = {};

      if (lock !== undefined) {
        formState[checkboxFieldPath] = { ...getField(checkboxFieldPath), value: lock, isModified: true };
      }

      if (sourceValue !== undefined) {
        const slugField = getField(slugPath);
        const slug = formatSlug(sourceValue);
        if (slug !== (slugField?.value ?? '')) {
          formState[slugPath] = { ...slugField, value: slug, isModified: true };
        }
      }

      if (Object.keys(formState).length === 0) return;

      // Single-field updates clear other fields' modified flags, exposing Title to stale autosave responses.
      dispatchFields({ type: 'UPDATE_MANY', formState });
      setModified(true);
    },
    [checkboxFieldPath, dispatchFields, getField, setModified, slugPath],
  );

  useEffect(() => {
    const form = containerRef.current?.closest('form');
    if (!form || readOnlyFromProps) return;

    let editedSource: HTMLInputElement | HTMLTextAreaElement | undefined;

    // Payload uses the field path as the input name.
    const onInput = ({ target }: Event) => {
      if (
        (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) &&
        target.form === form &&
        target.name === sourcePath
      ) {
        editedSource = target;
      }
    };

    const onFocusOut = ({ target }: FocusEvent) => {
      if (!editedSource || target !== editedSource) return;

      const sourceValue = editedSource.value;
      editedSource = undefined;
      if (getField(checkboxFieldPath)?.value === true) updateSlugFields({ sourceValue });
    };

    form.addEventListener('input', onInput);
    form.addEventListener('focusout', onFocusOut);
    return () => {
      form.removeEventListener('input', onInput);
      form.removeEventListener('focusout', onFocusOut);
    };
  }, [checkboxFieldPath, getField, readOnlyFromProps, sourcePath, updateSlugFields]);

  const handleLock = (e: React.MouseEvent) => {
    e.preventDefault();
    if (readOnlyFromProps) return;

    if (isLocked) {
      updateSlugFields({ lock: false });
    } else {
      const sourceValue = getField(sourcePath)?.value;
      updateSlugFields({ lock: true, sourceValue: typeof sourceValue === 'string' ? sourceValue : '' });
    }
  };

  return (
    <div className="field-type custom-slug-field-component" ref={containerRef}>
      <div className="label-wrapper">
        <FieldLabel htmlFor={`field-${slugPath.replace(/\./g, '__')}`} label={label} />

        <Button className="lock-button" buttonStyle="none" disabled={readOnlyFromProps} onClick={handleLock}>
          {isLocked ? 'Unlock' : 'Lock'}
        </Button>
      </div>

      <TextInput value={value} onChange={setValue} path={slugPath} readOnly={readOnlyFromProps || isLocked} />
    </div>
  );
};
