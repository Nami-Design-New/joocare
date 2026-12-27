'use client';

import { useRef, useState } from 'react';
import { useForm, useFormState } from 'react-hook-form';
import { typedZodResolver } from '@/shared/lib/typed-zod-resolver';
import { CV_BUILDER_STEPS } from '../constants';
import type {
  CvBuilderMode,
  CvBuilderRemoteData,
  CvBuilderValues,
} from '../types/cv-builder.types';
import { getEmptyCvValues } from '../utils/cv-builder-defaults';
import { getCvId } from '../utils/cv-builder-response';
import { useCvBuilderSchema } from './useCvBuilderSchema';
import { useSaveCvBuilderStepOne } from './useSaveCvBuilderStepOne';
import { useSaveCvBuilderStep } from './useSaveCvBuilderStep';

const LAST_STEP = CV_BUILDER_STEPS.length - 1;

function getInitialValues(
  mode: CvBuilderMode,
  remoteCv: CvBuilderRemoteData | null,
): CvBuilderValues {
  if (mode !== 'new' && remoteCv?.values) return remoteCv.values;
  return getEmptyCvValues();
}

/** `storing-pdf`: "Save & Continue Later" is regenerating the CV PDF.
 * `saved`: the CV was saved ("Save & Continue Later", or "Apply" in the last
 * step's preview). */
export type CvBuilderModal = 'saved' | 'preview' | 'storing-pdf' | null;

// Wizard state: one form for all steps, the current step and the footer actions.
export function useCvBuilderWizard(
  mode: CvBuilderMode,
  remoteCv: CvBuilderRemoteData | null,
) {
  const schema = useCvBuilderSchema();
  const saveStepOne = useSaveCvBuilderStepOne();
  const saveStep = useSaveCvBuilderStep();
  const form = useForm<CvBuilderValues>({
    resolver: typedZodResolver(schema),
    defaultValues: getInitialValues(mode, remoteCv),
    // Real-time validation: on blur and on every change
    mode: 'all',
  });
  const initialCompleted =
    mode === 'edit'
      ? CV_BUILDER_STEPS.length
      : Math.max((remoteCv?.currentStep ?? 1) - 1, 0);
  const [completedCount, setCompletedCount] = useState(initialCompleted);
  const [stepIndex, setStepIndex] = useState(
    mode === 'draft'
      ? Math.min(Math.max((remoteCv?.currentStep ?? 1) - 1, 0), LAST_STEP)
      : 0,
  );
  const [modal, setModal] = useState<CvBuilderModal>(null);
  // Errors shown on the current step lock the stepper until they are fixed.
  const { errors } = useFormState({
    control: form.control,
    name: CV_BUILDER_STEPS[stepIndex].key,
  });
  const hasStepErrors = Boolean(errors[CV_BUILDER_STEPS[stepIndex].key]);
  const [isCvUploaded, setIsCvUploaded] = useState(false);
  // CV id the summary suggestion needs: from the loaded CV, or (a new CV) from
  // the step-nine save response.
  const [cvId, setCvId] = useState(remoteCv?.cvId ?? null);
  // Read right after a save (before the state update renders).
  const completedRef = useRef(initialCompleted);
  // A step was saved since the CV PDF was last stored, so the PDF is outdated.
  const isPdfOutdated = useRef(false);
  const savedSteps = useRef<Map<number, string> | null>(null);
  // Photo the server already has (a full URL from `GET cv`). Only a new upload
  // (a stored `images/...` path) is sent with step one.
  const savedPhoto = useRef(form.getValues('personal.photo'));

  if (savedSteps.current === null) {
    savedSteps.current = new Map(
      CV_BUILDER_STEPS.slice(0, initialCompleted).map((step, index) => [
        index,
        JSON.stringify(form.getValues(step.key)),
      ]),
    );
  }

  const goToStep = (index: number) => {
    setStepIndex(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Validates and saves the current step (skipped when it is unchanged since
  // the last save). Returns false when the step is invalid or the save failed.
  const saveCurrentStep = async () => {
    const step = CV_BUILDER_STEPS[stepIndex];
    const currentValues = JSON.stringify(form.getValues(step.key));
    const savedStep = savedSteps.current?.get(stepIndex);
    if (savedStep === currentValues) return true;
    const saved: Partial<CvBuilderValues> = savedStep
      ? { [step.key]: JSON.parse(savedStep) }
      : {};

    // Array form: the error update then reaches every nested field of the step.
    const isValid = await form.trigger([step.key], {
      shouldFocus: true,
    });
    if (!isValid) return false;

    try {
      if (stepIndex === 0) {
        const personal = form.getValues('personal');
        await saveStepOne.mutateAsync({
          personal,
          photoChanged: personal.photo !== savedPhoto.current,
          savedMaritalStatus: saved.personal?.maritalStatus,
        });
        savedPhoto.current = personal.photo;
      } else {
        const response = await saveStep.mutateAsync({
          step: stepIndex + 1,
          values: form.getValues(),
          saved,
        });
        if (step.key === 'conferences') {
          setCvId((currentId) => getCvId(response) ?? currentId);
        }
      }
    } catch {
      return false;
    }

    savedSteps.current?.set(stepIndex, currentValues);
    completedRef.current = Math.max(completedRef.current, stepIndex + 1);
    setCompletedCount(completedRef.current);
    // The CV changed, so the stored PDF has to be generated again.
    setIsCvUploaded(false);
    isPdfOutdated.current = true;
    return true;
  };

  const next = async () => {
    if (!(await saveCurrentStep())) return;
    // Last step: the preview opens; its "Apply" stores the CV PDF.
    if (stepIndex === LAST_STEP) setModal('preview');
    else goToStep(stepIndex + 1);
  };

  // "Save & Continue Later": save the current step, then show the success
  // modal. A complete CV whose data changed also gets its PDF stored again
  // first (a draft has no PDF until it is finished).
  const saveForLater = async () => {
    if (!(await saveCurrentStep())) return;
    const isComplete = completedRef.current >= CV_BUILDER_STEPS.length;
    if (isComplete && isPdfOutdated.current) setModal('storing-pdf');
    else setModal('saved');
  };

  const markCvUploaded = () => {
    setIsCvUploaded(true);
    isPdfOutdated.current = false;
  };

  // The PDF stored by "Save & Continue Later": show the success modal.
  const finishStoringPdf = () => {
    markCvUploaded();
    setModal('saved');
  };

  return {
    form,
    mode,
    cvId,
    stepIndex,
    isFirstStep: stepIndex === 0,
    isLastStep: stepIndex === LAST_STEP,
    /** Done steps and the current one can be opened from the stepper, unless
     * the current step shows validation errors. */
    canOpenStep: (index: number) =>
      index === stepIndex || (!hasStepErrors && index <= completedCount),
    isStepCompleted: (index: number) => index < completedCount,
    goToStep,
    next,
    saveForLater,
    isSaving:
      saveStepOne.isPending || saveStep.isPending || modal === 'storing-pdf',
    isStoringPdf: modal === 'storing-pdf',
    isCvUploaded,
    markCvUploaded,
    finishStoringPdf,
    prev: () => goToStep(Math.max(0, stepIndex - 1)),
    modal,
    setModal,
    closeModal: () => setModal(null),
  };
}

export type CvBuilderWizard = ReturnType<typeof useCvBuilderWizard>;
