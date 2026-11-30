import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import DisciplinesSection from '../components/DisciplinesSection';
import FacilityGallerySection from '../components/FacilityGallerySection';
import MembershipsSection from '../components/MembershipsSection';
import WellnessToolsSection from '../components/WellnessToolsSection';
import TrialFormSection from '../components/TrialFormSection';
import Footer from '../components/Footer';

export default function HomePage() {
  const [selectedBranchId, setSelectedBranchId] = useState('vishrambag');
  const [trainingFrequency, setTrainingFrequency] = useState('alternate');
  const [selectedPlanId, setSelectedPlanId] = useState('vb-6m');
  const [selectedGoal, setSelectedGoal] = useState('General Fitness');

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBranchChange = (branchId) => {
    setSelectedBranchId(branchId);
    setSelectedPlanId((prev) => {
      if (
        branchId === 'vijaynagar' &&
        !prev.startsWith('vn-') &&
        prev !== 'junior-pt' &&
        prev !== 'senior-pt' &&
        prev !== 'vijaynagar-day-pass'
      ) {
        return 'vn-6m';
      }
      if (
        branchId === 'vishrambag' &&
        !prev.startsWith('vb-') &&
        prev !== 'general-pt' &&
        prev !== 'premium-pt' &&
        prev !== 'vishrambag-day-pass'
      ) {
        return 'vb-6m';
      }
      return prev;
    });
  };

  const handleSelectPlan = (planId, branchId, freq) => {
    setSelectedBranchId(branchId);
    setSelectedPlanId(planId);
    if (freq) {
      setTrainingFrequency(freq);
    }
    scrollToSection('enquire');
  };

  const handleSelectGoal = (goal) => {
    setSelectedGoal(goal);
    scrollToSection('enquire');
  };

  const handleEnquireClick = () => {
    scrollToSection('branches');
  };

  return (
    <div className="min-h-screen bg-white text-[#071A10]">
      <Navbar onEnquireClick={handleEnquireClick} />

      <main>
        <HeroSection onJoinClick={handleEnquireClick} />

        <DisciplinesSection onSelectGoal={handleSelectGoal} />

        <FacilityGallerySection />

        <MembershipsSection
          selectedBranchId={selectedBranchId}
          onSelectBranch={handleBranchChange}
          frequency={trainingFrequency}
          onChangeFrequency={setTrainingFrequency}
          selectedPlanId={selectedPlanId}
          onSelectPlan={handleSelectPlan}
        />

        <WellnessToolsSection onApplyRecommendedGoal={handleSelectGoal} />

        <TrialFormSection
          selectedPlanId={selectedPlanId}
          selectedBranchId={selectedBranchId}
          frequency={trainingFrequency}
          selectedGoal={selectedGoal}
          onPlanChange={setSelectedPlanId}
          onBranchChange={handleBranchChange}
          onFrequencyChange={setTrainingFrequency}
          onGoalChange={setSelectedGoal}
        />
      </main>

      <Footer />
    </div>
  );
}
