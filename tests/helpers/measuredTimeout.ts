const loadFactor = 5;

export function measuredTimeout({
  secondsAlone,
}: {
  secondsAlone: number;
}): number {
  return secondsAlone * loadFactor * 1000;
}
