const CommonUtils = {
  sleep: (ms: number): Promise<void> =>
    // oxlint-disable-next-line promise/avoid-new -- setTimeout has no native Promise API in browser environments
    new Promise((resolve) => {
      setTimeout(resolve, ms);
    }),
};

export default CommonUtils;
