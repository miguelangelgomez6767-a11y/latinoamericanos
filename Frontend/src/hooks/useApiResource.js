import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function useApiResource(
  endpoint,
  { initialData = null, fallbackError = "No fue posible cargar la información." } = {}
) {
  const [fallbackData] = useState(() => initialData);
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState(() => ({
    endpoint,
    reloadKey: 0,
    data: fallbackData,
    error: "",
    loading: Boolean(endpoint),
  }));

  useEffect(() => {
    if (!endpoint) return undefined;

    let active = true;
    apiRequest(endpoint)
      .then((result) => {
        if (active) {
          setResult({
            endpoint,
            reloadKey,
            data: result,
            error: "",
            loading: false,
          });
        }
      })
      .catch((requestError) => {
        if (active) {
          setResult({
            endpoint,
            reloadKey,
            data: fallbackData,
            error: requestError.message || fallbackError,
            loading: false,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [endpoint, fallbackData, fallbackError, reloadKey]);

  const refresh = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);
  const isCurrentResult =
    result.endpoint === endpoint && result.reloadKey === reloadKey;

  return {
    data: isCurrentResult ? result.data : fallbackData,
    loading: Boolean(endpoint) && (!isCurrentResult || result.loading),
    error: isCurrentResult ? result.error : "",
    refresh,
  };
}
