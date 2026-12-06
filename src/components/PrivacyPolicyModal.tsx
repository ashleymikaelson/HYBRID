/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, X, Shield, Lock, FileText, Mail, Building } from 'lucide-react';
import { PRIVACY_POLICY } from '../data/settingsData.ts';
import { useTheme } from '../context/ThemeContext.tsx';

interface PrivacyPolicyModalProps {
  onClose: () => void;
}

interface PrivacySection {
  title: string;
  lines: string[];
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ onClose }) => {
  const { isLight } = useTheme();

  // Parse the PRIVACY_POLICY markdown into intro and structured sections
  const { intro, sections, lastUpdated } = React.useMemo(() => {
    const rawLines = PRIVACY_POLICY.split('\n');
    const introLines: string[] = [];
    const parsedSections: PrivacySection[] = [];
    let currentSection: PrivacySection | null = null;
    let extractedLastUpdated = 'Last Updated: September 4, 2026';

    let index = 0;
    // Collect intro before first ## section
    while (index < rawLines.length) {
      const line = rawLines[index].trim();
      if (line.startsWith('## 1.') || line.startsWith('## 1 ')) {
        break;
      }
      if (line.includes('Last Updated:')) {
        const match = line.match(/Last Updated:?\s*([^*]+)/i);
        if (match) {
          extractedLastUpdated = `Last Updated: ${match[1].trim()}`;
        }
      } else if (
        !line.startsWith('# HYBRID') &&
        line !== '---'
      ) {
        if (line) introLines.push(line);
      }
      index++;
    }

    // Parse all ## sections
    while (index < rawLines.length) {
      const line = rawLines[index].trim();

      // Check for section headers: ## X. TITLE
      const sectionMatch = line.match(/^##\s+(\d+\.\s+.*)/);
      if (sectionMatch) {
        if (currentSection) {
          parsedSections.push(currentSection);
        }
        currentSection = {
          title: sectionMatch[1],
          lines: [],
        };
      } else if (line === '---') {
        // Divider line, skip
      } else if (currentSection && line) {
        currentSection.lines.push(line);
      }
      index++;
    }

    if (currentSection) {
      parsedSections.push(currentSection);
    }

    return {
      intro: introLines,
      sections: parsedSections,
      lastUpdated: extractedLastUpdated,
    };
  }, []);

  // Helper to render bold markdown formatting
  const renderFormattedText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className={`font-semibold ${isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'}`}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <div
      id="privacy-policy-overlay"
      className={`fixed inset-0 z-50 flex items-center justify-center sm:p-4 md:p-6 backdrop-blur-md ${
        isLight ? 'bg-black/50' : 'bg-black/90'
      }`}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-3xl flex flex-col sm:rounded-2xl border overflow-hidden ${
          isLight
            ? 'border-[rgba(138,109,59,0.35)] shadow-[0_20px_60px_rgba(138,109,59,0.18)] text-[#291319]'
            : 'border-[#C5A059]/35 shadow-[0_25px_60px_rgba(0,0,0,0.95)] text-[#E6D5B8]'
        }`}
        style={{
          background: isLight
            ? 'linear-gradient(180deg, #FFFDF9 0%, #F9F5EC 40%, #F1E9DC 100%)'
            : 'linear-gradient(180deg, #18040a 0%, #0c0205 100%)',
        }}
      >
        {/* TOP NAVIGATION BAR */}
        <header className={`sticky top-0 z-10 px-4 sm:px-6 py-3.5 border-b backdrop-blur-md flex items-center justify-between gap-3 ${
          isLight
            ? 'border-[rgba(138,109,59,0.2)] bg-[#F5EDE0]/95'
            : 'border-[#C5A059]/20 bg-[#150308]/95'
        }`}>
          {/* Back button */}
          <button
            id="privacy-back-button"
            onClick={onClose}
            aria-label="Back to Settings"
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border transition-all text-xs font-serif tracking-wider uppercase cursor-pointer shrink-0 ${
              isLight
                ? 'border-[rgba(138,109,59,0.3)] bg-[#FAF6EF] text-[#8A6D3B] hover:bg-[#F2ECE0]'
                : 'border-[#C5A059]/30 hover:border-[#C5A059]/70 bg-[#22070e]/80 hover:bg-[#2e0b14] text-[#C5A059] hover:text-[#F3E7D3]'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden xs:inline">Back</span>
          </button>

          {/* Title & Subtitle */}
          <div className="text-center flex-1 min-w-0">
            <h1
              className={`text-sm sm:text-base md:text-lg font-normal tracking-[0.18em] uppercase font-serif truncate ${
                isLight ? 'text-[#291319]' : 'text-[#C5A059]'
              }`}
              style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
            >
              Privacy Policy
            </h1>
            <p className={`text-[11px] sm:text-xs font-serif italic truncate ${
              isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/70'
            }`}>
              {lastUpdated}
            </p>
          </div>

          {/* Close button */}
          <button
            id="privacy-close-button"
            onClick={onClose}
            aria-label="Close Privacy Policy"
            className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
              isLight
                ? 'text-[#8A6D3B]/80 hover:text-[#8A6D3B] hover:bg-[#8A6D3B]/10'
                : 'text-[#C5A059]/70 hover:text-[#C5A059] hover:bg-[#C5A059]/10'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* SCROLLABLE DOCUMENT CONTENT */}
        <div
          id="privacy-scroll-container"
          className={`flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-6 font-serif text-sm sm:text-[15px] leading-relaxed scroll-smooth ${
            isLight ? 'text-[#3E252C]' : 'text-[#E6D5B8]/85'
          }`}
        >
          {/* Document Header Banner */}
          <div className={`border-b pb-5 ${isLight ? 'border-[rgba(138,109,59,0.2)]' : 'border-[#C5A059]/20'}`}>
            <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full border text-xs uppercase tracking-widest mb-3 ${
              isLight
                ? 'border-[rgba(138,109,59,0.3)] bg-[#8A6D3B]/10 text-[#8A6D3B]'
                : 'border-[#C5A059]/30 bg-[#C5A059]/10 text-[#C5A059]'
            }`}>
              <Lock className="w-3.5 h-3.5" />
              <span>Confidentiality & Protection</span>
            </div>
            <h2
              className={`text-lg sm:text-2xl font-normal tracking-[0.14em] uppercase font-serif mb-2 ${
                isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'
              }`}
              style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
            >
              HYBRID — PRIVACY POLICY
            </h2>
            <p className={`text-xs font-serif italic ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`}>
              {lastUpdated}
            </p>
          </div>

          {/* Intro Section */}
          <div className="space-y-3 pb-2">
            {intro.map((p, idx) => (
              <p key={idx} className={isLight ? 'text-[#3E252C]' : 'text-[#E6D5B8]/90'}>
                {renderFormattedText(p)}
              </p>
            ))}
          </div>

          {/* All Sections */}
          <div className="space-y-8">
            {sections.map((section, sIdx) => {
              return (
                <article
                  key={sIdx}
                  className="space-y-3 pt-2"
                >
                  {/* Section Heading */}
                  <div className={`flex items-center space-x-2 border-b pb-2 ${
                    isLight ? 'border-[rgba(138,109,59,0.2)]' : 'border-[#C5A059]/20'
                  }`}>
                    <Shield className={`w-4 h-4 shrink-0 ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`} />
                    <h3
                      className={`text-sm sm:text-base font-normal tracking-[0.12em] uppercase font-serif ${
                        isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                      }`}
                      style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                    >
                      {section.title}
                    </h3>
                  </div>

                  {/* Section Content Lines */}
                  <div className="space-y-3 pt-1">
                    {section.lines.map((line, lIdx) => {
                      // Check for subsection headers: ### Subsection Title
                      if (line.startsWith('### ')) {
                        const subTitle = line.replace(/^###\s+/, '');
                        return (
                          <div
                            key={lIdx}
                            className={`pt-2 pb-1 border-l-2 pl-3 my-2 ${
                              isLight ? 'border-[rgba(138,109,59,0.4)]' : 'border-[#C5A059]/40'
                            }`}
                          >
                            <h4
                              className={`text-xs sm:text-sm font-semibold tracking-wider uppercase font-serif ${
                                isLight ? 'text-[#291319]' : 'text-[#F3E7D3]'
                              }`}
                              style={{ fontFamily: "'Cinzel', 'Georgia', serif" }}
                            >
                              {subTitle}
                            </h4>
                          </div>
                        );
                      }

                      // Check for bullet items
                      if (line.startsWith('- ') || line.startsWith('• ')) {
                        const bulletText = line.replace(/^[-•]\s*/, '');
                        return (
                          <div key={lIdx} className="flex items-start space-x-2.5 pl-2 sm:pl-4">
                            <span className={`text-xs mt-1.5 leading-none shrink-0 ${
                              isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'
                            }`}>
                              ✦
                            </span>
                            <span className={isLight ? 'text-[#3E252C]' : 'text-[#E6D5B8]/90'}>
                              {renderFormattedText(bulletText)}
                            </span>
                          </div>
                        );
                      }

                      // Check for Contact Us specific fields (Developer/Company, Support Email)
                      if (line.startsWith('Developer/Company:')) {
                        return (
                          <div
                            key={lIdx}
                            className={`flex items-center space-x-2 p-3 rounded-lg border text-xs sm:text-sm ${
                              isLight
                                ? 'border-[rgba(138,109,59,0.3)] bg-[#F5EBE0]'
                                : 'border-[#C5A059]/25 bg-[#25070f]/60'
                            }`}
                          >
                            <Building className={`w-4 h-4 shrink-0 ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`} />
                            <span className={isLight ? 'text-[#3E252C]' : 'text-[#E6D5B8]/90'}>
                              {renderFormattedText(line)}
                            </span>
                          </div>
                        );
                      }

                      if (line.startsWith('Support Email:')) {
                        return (
                          <div
                            key={lIdx}
                            className={`flex items-center space-x-2 p-3 rounded-lg border text-xs sm:text-sm ${
                              isLight
                                ? 'border-[rgba(138,109,59,0.3)] bg-[#F5EBE0]'
                                : 'border-[#C5A059]/25 bg-[#25070f]/60'
                            }`}
                          >
                            <Mail className={`w-4 h-4 shrink-0 ${isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]'}`} />
                            <span className={isLight ? 'text-[#3E252C]' : 'text-[#E6D5B8]/90'}>
                              {renderFormattedText(line)}
                            </span>
                          </div>
                        );
                      }

                      // Normal paragraph
                      return (
                        <p key={lIdx} className={isLight ? 'text-[#3E252C]' : 'text-[#E6D5B8]/90'}>
                          {renderFormattedText(line)}
                        </p>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Document Footer Notice */}
          <div className={`pt-6 border-t text-center space-y-2 ${
            isLight ? 'border-[rgba(138,109,59,0.2)]' : 'border-[#C5A059]/20'
          }`}>
            <p className={`text-xs sm:text-sm font-serif tracking-wider ${
              isLight ? 'text-[#8A6D3B]' : 'text-[#C5A059]/90'
            }`}>
              © 2026 ASHLEY. All rights reserved.
            </p>
            <p className={`text-[11px] font-serif italic ${
              isLight ? 'text-[#5C3F46]' : 'text-[#E6D5B8]/60'
            }`}>
              HYBRID Application • All 20 Privacy Policy Sections Active & Enforceable
            </p>
          </div>
        </div>

        {/* BOTTOM ACTION BAR */}
        <footer className={`sticky bottom-0 z-10 px-4 sm:px-6 py-3 border-t backdrop-blur-md flex items-center justify-between gap-3 ${
          isLight
            ? 'border-[rgba(138,109,59,0.2)] bg-[#F5EDE0]/95'
            : 'border-[#C5A059]/20 bg-[#150308]/95'
        }`}>
          <button
            onClick={onClose}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-xs font-serif uppercase tracking-wider cursor-pointer ${
              isLight
                ? 'border-[rgba(138,109,59,0.3)] text-[#8A6D3B] hover:bg-[#8A6D3B]/10'
                : 'border-[#C5A059]/30 text-[#C5A059] hover:bg-[#C5A059]/10'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Settings</span>
          </button>

          <button
            onClick={onClose}
            className={`px-5 py-1.5 rounded-lg font-medium text-xs font-serif uppercase tracking-wider shadow-md transition-all cursor-pointer ${
              isLight
                ? 'bg-[#8A6D3B] text-white hover:bg-[#72572C] hover:shadow-[0_0_15px_rgba(138,109,59,0.3)]'
                : 'bg-[#C5A059] hover:bg-[#d4b068] text-[#120306] hover:shadow-[0_0_15px_rgba(197,160,89,0.3)]'
            }`}
          >
            I Understand
          </button>
        </footer>
      </motion.div>
    </div>
  );
};
