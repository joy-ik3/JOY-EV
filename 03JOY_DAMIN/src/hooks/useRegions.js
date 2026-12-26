import regions from '../data/regions.json';

export function useRegions() {
  const data = Array.isArray(regions) ? regions : [];
  return {
    status: data.length ? 'ready' : 'error',
    data,
    reload: () => {}
  };
}
