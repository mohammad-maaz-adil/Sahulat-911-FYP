import api from './api';

export const startJourney = async (destination, expectedEndTime, currentLocation) => {
  return await api.post('/journeys/start', {
    destination,
    expectedEndTime,
    currentLocation
  });
};

export const updateJourneyLocation = async (journeyId, currentLocation) => {
  return await api.put(`/journeys/${journeyId}/location`, { currentLocation });
};

export const stopJourney = async (journeyId) => {
  return await api.put(`/journeys/${journeyId}/stop`);
};

export const triggerJourneySOS = async (journeyId) => {
  return await api.put(`/journeys/${journeyId}/sos`);
};
