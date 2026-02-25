
import { useSimulation } from '../context';

export const usePhotonFlux = () => {
  const { results } = useSimulation();
  return results.photonFlux;
};
