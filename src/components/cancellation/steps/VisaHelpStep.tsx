import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useMemo, useState, useEffect } from 'react';

interface VisaHelpStepProps {
  providesLawyer: boolean | null;
  setProvidesLawyer: (val: boolean) => void;
  visaType: string;
  setVisaType: (val: string) => void;
  foundJobWithMigrateMate: 'yes' | 'no' | null;
}

const VisaHelpStep: React.FC<VisaHelpStepProps> = ({ providesLawyer, setProvidesLawyer, visaType, setVisaType, foundJobWithMigrateMate }) => {
  // (was: followUpVariants) removed unused constant to satisfy linter

  const introText = useMemo(() => {
    if (providesLawyer === true) {
      return 'What visa will you be applying for?&nbsp;';
    } else if (providesLawyer === false) {
      return 'We can connect you with one of our trusted partners. Which visa would you like to apply for?&nbsp;';
    }
    return ''; // Should not be displayed if neither is selected
  }, [providesLawyer]);

  // --- Visa validation logic ---
  const VALID_VISA_TYPES_RAW = [
    // Common Non-immigrant Work Visas
    'H-1B', 'H-1B Cap Exempt', 'H-1B1', 'H-2A', 'H-2B', 'H-3',
    'L-1A', 'L-1B',
    'O-1', 'O-2',
    'P-1', 'P-2', 'P-3',
    'E-1', 'E-2', 'E-3', 'TN',

    // Student / Exchange Related Work Authorization
    'F-1', 'J-1', 'M-1', 'OPT', 'CPT', 'STEM OPT',

    // Other Non-immigrant
    'Q-1', 'R-1', 'CW-1', 'I',

    // Immigrant (Permanent) Visas
    'EB-1', 'EB-2', 'EB-3', 'EB-4', 'EB-5'
  ];

  const normalizeVisa = (v:string)=>v.toLowerCase().replace(/[^a-z0-9]/g,'');
  const VALID_VISA_TYPES = VALID_VISA_TYPES_RAW.map(normalizeVisa);

  const [visaError, setVisaError] = useState('');

  useEffect(() => {
    const normalizedInput = normalizeVisa(visaType);

    if (!normalizedInput) {
      setVisaError('');
      return;
    }

    // Check if the current input is a valid prefix of any recognized visa type
    const isPrefix = VALID_VISA_TYPES.some(validType =>
      validType.startsWith(normalizedInput)
    );

    if (isPrefix) {
      setVisaError(''); // It's a valid start, so no error
    } else {
      // Only show error if the prefix is definitively wrong
      setVisaError('Please enter a valid U.S. visa type or status (e.g., H-1B, L-1, F-1, OPT).');
    }
  }, [visaType, VALID_VISA_TYPES]);

  return (
    <div className="flex flex-row max-[500px]:flex-col gap-3 sm:gap-5">
      {/* Main Content */}
      <div className="w-full min-w-0 space-y-6 sm:pb-0">
        {/* Heading */}
        <div className="text-[24px] sm:text-[36px] leading-36 tracking-tight text-warm-gray-800 font-semibold">
          {foundJobWithMigrateMate === 'yes' ? (
            <p>We helped you land the job, now let’s help you secure your visa.</p>
          ) : (
            <>
              <p>You landed the job!</p>
              <p className="italic">That’s what we live for.</p>
            </>
          )}
        </div>

        {/* Mobile Divider */}
        <div className="w-full h-px bg-warm-gray-300 sm:hidden" />

        {/* Sub-heading */}
        {foundJobWithMigrateMate !== 'yes' && (
          <p className="text-[18px] sm:text-[20px] leading-[26px] tracking-tighter text-warm-gray-800 font-semibold max-w-[540px]">
            Even if it wasn’t through Migrate Mate, let us help get your visa sorted.
          </p>
        )}

        {/* Question Block */}
        <div className="space-y-4">
          <p className="text-[14px] sm:text-[16px] leading-21 tracking-tighter font-semibold text-warm-gray-700">
            Is your company providing an immigration lawyer to help with your visa?&nbsp;*
          </p>

          {/* Options */}
          <div className="space-y-4">
            {[
              { label: 'Yes', value: true },
              { label: 'No', value: false }
            ].map(option => (
              <label
                key={option.label}
                className="flex items-center gap-3 cursor-pointer select-none"
              >
                <input
                  type="radio"
                  name="lawyer"
                  value={String(option.value)}
                  checked={providesLawyer === option.value}
                  onChange={() => setProvidesLawyer(option.value)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    'inline-flex h-5 w-5 items-center justify-center rounded-full border-2',
                    providesLawyer === option.value
                      ? 'border-brand-primary bg-brand-primary'
                      : 'border-warm-gray-700'
                  )}
                >
                  {providesLawyer === option.value && (
                    <span className="block h-2.5 w-2.5 rounded-full bg-white" />
                  )}
                </span>
                <span className="text-[16px] leading-21 tracking-tighter font-medium text-warm-gray-700">
                  {option.label}
                </span>
              </label>
            ))}
          </div>

          {/* Conditional Follow-up Section */}
          <AnimatePresence mode="wait" initial={false}>
            {providesLawyer !== null && (
              <motion.div
                key={String(providesLawyer)}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="space-y-4 pt-2 overflow-hidden"
              >
                  <p className="text-[20px] font-medium text-warm-gray-800">
                    {introText}
                  </p>
                  <div className="relative w-full">
                    <input
                      id="visa-type-input"
                      type="text"
                      placeholder=" "
                      value={visaType}
                      onChange={(e) => setVisaType(e.target.value)}
                      className="peer w-full h-10 border border-[#62605c] rounded-lg px-3 pt-3 pb-2 focus:outline-none focus:ring-2 focus:ring-brand-primary text-warm-gray-800 placeholder-transparent placeholder-warm-gray-700 transition-all duration-300 ease-out"
                    />
                    <label
                      htmlFor="visa-type-input"
                      className="absolute left-3 top-3 [font-size:clamp(12px,3vw,16px)] text-warm-gray-700 pointer-events-none transition-all duration-300 ease-out bg-white px-1 z-10
                        peer-placeholder-shown:top-3 peer-placeholder-shown:[font-size:clamp(12px,3vw,16px)] peer-placeholder-shown:bg-transparent
                        peer-focus:-top-2.5 peer-focus:text-[12px] peer-focus:bg-white peer-focus:px-1
                        peer-not-placeholder-shown:-top-2.5 peer-not-placeholder-shown:text-[12px] peer-not-placeholder-shown:bg-white peer-not-placeholder-shown:px-1"
                    >
                      Enter Visa Type&nbsp;*
                    </label>
                  </div>
                  <AnimatePresence mode="wait" initial={false}>
                    {visaError && (
                      <motion.div
                        key="visa-error-wrapper"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        style={{ overflow: 'hidden' }}
                      >
                        <p className="text-red-600 text-[12px]" role="alert">
                          {visaError}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
        </div>

        {/* Desktop Right Image placeholder for consistency (unused) */}
      </div>
    </div>
  );
};

export default VisaHelpStep; 