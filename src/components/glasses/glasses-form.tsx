"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import type { Category } from "@/app/dashboard/categories/page";
import type { FormType } from "./types";
import MultiStepForm from "../multi-step-form";
import BasicInformation from "./form/basic-info";
import GlassesImage from "./form/glasses-image";
import GlassesVariant from "./form/glasses-variant";
import Preview from "./form/preview";

interface GlassesFormProps {
  categories: Category[];
}

const steps = [
  {
    id: "basic-info",
    title: "Informasi Dasar",
    number: 1,
  },
  {
    id: "glasses-image",
    title: "Foto Kacamata",
    number: 2,
  },
  {
    id: "glasses-attribute",
    title: "Varian Kacamata",
    number: 3,
  },
  {
    id: "preview",
    title: "Preview",
    number: 4,
  },
];

export default function GlassesForm({
  categories,
}: GlassesFormProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const isFirstStep = currentStep === 1;
  const [isLoading, setIsLoading] = useState(false);
  const isLastStep = currentStep === steps.length;
  const [isGlassesImageLoading, setIsGlassesImageLoading] = useState(false);
  const isFirstRender = useRef(true);
  const [isDraftLoading, setIsDraftLoading] = useState(true);

  const [data, setData] = useState<FormType>({
    id: '',
    categoryId: null,
    promoId: null,
    name: '',
    description: null,
    productType: 'glasses',
    glassesCode: null,

    advantages: [],

    images: [],

    attributes: [
      {
        id: crypto.randomUUID(),
        name: "",
        values: [
          {
            id: crypto.randomUUID(),
            value: "",
          },
        ],
      },
    ],
    variants: [],
  });

  const loadDraft = useCallback(async () => {
    try {
      const response = await fetch("/api/product-drafts");

      if (!response.ok) {
        throw new Error("Failed to load draft");
      }

      const draft = await response.json();

      if (draft?.data) {
        setData(draft.data);
      }
    } catch (error) {
      console.error("Failed to load draft:", error);
    } finally {
      setIsDraftLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDraft();
  }, [loadDraft]);

  const saveDraft = async (draftData: FormType) => {
    try {
      await fetch("/api/product-drafts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          data: draftData,
        }),
      });
    } catch (error) {
      console.error("Failed to save draft:", error);
    }
  };

  useEffect(() => {
    if (isDraftLoading) {
      return
    }

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timeout = setTimeout(() => {
      void saveDraft(data);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [data, isDraftLoading]);

  const handleClose = () => {
    router.back();
  }

  const handleNext = async () => {
    if (isLastStep) {
      await handleSubmit();
      return;
    }

    setCurrentStep((prev) => prev + 1);
  };

  const handlePrevious = () => {
    if (isFirstStep) {
      return;
    }

    setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    setIsLoading(true);

    try {
      // submit data ke server
      console.log("Submit glasses");
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInformation
            data={data}
            setData={setData}
            categories={categories}
          />
        );

      case 2:
        return (
          <GlassesImage
            data={data}
            setData={setData}
            onLoadingChange={setIsGlassesImageLoading}
          />
        );

      case 3:
        return (
          <GlassesVariant
            data={data}
            setData={setData}
          />
        );

      case 4:
        return <Preview />;

      default: return null;
    }
  };

  return (
    <MultiStepForm
      title='Tambah Kacamata Baru'
      steps={steps}
      currentStep={currentStep}
      onClose={handleClose}
      onNext={handleNext}
      onPrevious={handlePrevious}
      canGoNext={!isGlassesImageLoading}
      canGoPrevious={!isFirstStep}
      nextButtonText={
        isLastStep ? "Simpan Kacamata" : "Berikutnya"
      }
      isLoading={isLoading}
    >
      {renderStep()}
    </MultiStepForm>
  )
}