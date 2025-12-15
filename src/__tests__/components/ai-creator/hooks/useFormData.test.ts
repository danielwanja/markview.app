import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFormData } from '../../../../components/ai-creator/hooks/useFormData';

describe('useFormData', () => {
  it('should initialize with default form data', () => {
    const { result } = renderHook(() => useFormData());

    expect(result.current.formData.topic).toBe('');
    expect(result.current.formData.targetAudience).toBe('');
    expect(result.current.formData.numberOfSlides).toBe(10);
    expect(result.current.formData.keyPoints).toEqual(['']);
    expect(result.current.formData.tone).toBe('professional');
    expect(result.current.formData.includeExamples).toBe(true);
    expect(result.current.formData.includeSpeakerNotes).toBe(true);
  });

  it('should update form data via setFormData', () => {
    const { result } = renderHook(() => useFormData());

    act(() => {
      result.current.setFormData(prev => ({
        ...prev,
        topic: 'React Testing',
        targetAudience: 'Developers',
      }));
    });

    expect(result.current.formData.topic).toBe('React Testing');
    expect(result.current.formData.targetAudience).toBe('Developers');
  });

  it('should add a new key point', () => {
    const { result } = renderHook(() => useFormData());

    expect(result.current.formData.keyPoints).toHaveLength(1);

    act(() => {
      result.current.addKeyPoint();
    });

    expect(result.current.formData.keyPoints).toHaveLength(2);
    expect(result.current.formData.keyPoints[1]).toBe('');
  });

  it('should add multiple key points', () => {
    const { result } = renderHook(() => useFormData());

    act(() => {
      result.current.addKeyPoint();
      result.current.addKeyPoint();
      result.current.addKeyPoint();
    });

    expect(result.current.formData.keyPoints).toHaveLength(4);
  });

  it('should update a key point at specific index', () => {
    const { result } = renderHook(() => useFormData());

    act(() => {
      result.current.addKeyPoint();
    });

    act(() => {
      result.current.updateKeyPoint(0, 'First point');
    });

    act(() => {
      result.current.updateKeyPoint(1, 'Second point');
    });

    expect(result.current.formData.keyPoints[0]).toBe('First point');
    expect(result.current.formData.keyPoints[1]).toBe('Second point');
  });

  it('should remove a key point', () => {
    const { result } = renderHook(() => useFormData());

    act(() => {
      result.current.addKeyPoint();
    });

    act(() => {
      result.current.updateKeyPoint(0, 'Keep me');
    });

    act(() => {
      result.current.updateKeyPoint(1, 'Remove me');
    });

    expect(result.current.formData.keyPoints).toHaveLength(2);

    act(() => {
      result.current.removeKeyPoint(1);
    });

    expect(result.current.formData.keyPoints).toHaveLength(1);
    expect(result.current.formData.keyPoints[0]).toBe('Keep me');
  });

  it('should not remove the last key point', () => {
    const { result } = renderHook(() => useFormData());

    expect(result.current.formData.keyPoints).toHaveLength(1);

    act(() => {
      result.current.removeKeyPoint(0);
    });

    // Should still have one key point
    expect(result.current.formData.keyPoints).toHaveLength(1);
  });

  it('should update number of slides', () => {
    const { result } = renderHook(() => useFormData());

    act(() => {
      result.current.setFormData(prev => ({
        ...prev,
        numberOfSlides: 15,
      }));
    });

    expect(result.current.formData.numberOfSlides).toBe(15);
  });

  it('should update tone', () => {
    const { result } = renderHook(() => useFormData());

    act(() => {
      result.current.setFormData(prev => ({
        ...prev,
        tone: 'casual',
      }));
    });

    expect(result.current.formData.tone).toBe('casual');
  });

  it('should toggle includeExamples', () => {
    const { result } = renderHook(() => useFormData());

    expect(result.current.formData.includeExamples).toBe(true);

    act(() => {
      result.current.setFormData(prev => ({
        ...prev,
        includeExamples: false,
      }));
    });

    expect(result.current.formData.includeExamples).toBe(false);
  });

  it('should toggle includeSpeakerNotes', () => {
    const { result } = renderHook(() => useFormData());

    expect(result.current.formData.includeSpeakerNotes).toBe(true);

    act(() => {
      result.current.setFormData(prev => ({
        ...prev,
        includeSpeakerNotes: false,
      }));
    });

    expect(result.current.formData.includeSpeakerNotes).toBe(false);
  });
});

