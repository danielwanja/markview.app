import { useState } from 'react';
import { PresentationRequest } from '../../../types/ai';

export const useFormData = () => {
  const [formData, setFormData] = useState<PresentationRequest>({
    topic: '',
    targetAudience: '',
    numberOfSlides: 10,
    keyPoints: [''],
    tone: 'professional',
    includeExamples: true,
    includeSpeakerNotes: true,
  });

  const addKeyPoint = () => {
    setFormData(prev => ({
      ...prev,
      keyPoints: [...prev.keyPoints, ''],
    }));
  };

  const updateKeyPoint = (index: number, value: string) => {
    const newPoints = [...formData.keyPoints];
    newPoints[index] = value;
    setFormData(prev => ({ ...prev, keyPoints: newPoints }));
  };

  const removeKeyPoint = (index: number) => {
    if (formData.keyPoints.length > 1) {
      setFormData(prev => ({
        ...prev,
        keyPoints: prev.keyPoints.filter((_, i) => i !== index),
      }));
    }
  };

  return {
    formData,
    setFormData,
    addKeyPoint,
    updateKeyPoint,
    removeKeyPoint,
  };
};

