import { HouseholdProfile, CommunityProfile } from './schemas.js';
import { AirQualityReport } from '../air-quality/types.js';
import { DerivedSituation } from './types.js';

export function deriveSituation(
  profile: HouseholdProfile | CommunityProfile,
  report: AirQualityReport
): DerivedSituation {
  const currentPm25 = report.current.pm25;
  const currentPm10 = report.current.pm10;

  const isSmogSevere = currentPm25 >= 150;
  const isSmogModerate = currentPm25 >= 60 && currentPm25 < 150;

  let hasVulnerableIndividuals = false;
  let totalPeopleAffected = 1;

  if (profile.mode === 'household') {
    hasVulnerableIndividuals =
      profile.childrenCount > 0 || profile.eldersCount > 0 || profile.hasSensitiveMembers;
    totalPeopleAffected = profile.adultsCount + profile.childrenCount + profile.eldersCount;
  } else {
    hasVulnerableIndividuals = profile.hasChildrenOrElders;
    totalPeopleAffected = profile.approximatePeopleCount;
  }

  return {
    isSmogSevere,
    isSmogModerate,
    currentPm25,
    currentPm10,
    bestOutdoorHours: {
      start: report.bestWindow.startTime,
      end: report.bestWindow.endTime,
      avgPm25: report.bestWindow.avgPm25,
    },
    worstOutdoorHours: {
      start: report.worstWindow.startTime,
      end: report.worstWindow.endTime,
      avgPm25: report.worstWindow.avgPm25,
    },
    hasVulnerableIndividuals,
    totalPeopleAffected,
    isHousehold: profile.mode === 'household',
    isCommunity: profile.mode === 'community',
  };
}
