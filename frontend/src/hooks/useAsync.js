import { useCallback, useEffect, useState } from "react";
import { errMsg } from "../services/api.js";

// Runs an async loader when the page opens and returns { data, error, loading, reload }.
// If `intervalMs` is set it keeps refreshing while keepPolling(data) is true
// (used while a simulation is running).
export default function useAsync(loader, deps = [], intervalMs = 0, keepPolling = () => true) {
  const [state, setState] = useState({ data: null, error: null, loading: true });

  const run = useCallback(async () => {
    try {
      const data = await loader();
      setState({ data, error: null, loading: false });
      return data;
    } catch (e) {
      setState((s) => ({ ...s, error: errMsg(e), loading: false }));
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    let stopped = false;
    let timer;
    const loop = async () => {
      const data = await run();
      if (!stopped && intervalMs && data && keepPolling(data)) timer = setTimeout(loop, intervalMs);
    };
    loop();
    return () => { stopped = true; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, intervalMs]);

  return { ...state, reload: run };
}
