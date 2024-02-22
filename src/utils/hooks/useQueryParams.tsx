import { useLocation } from "react-router-dom";

export default function useQueryParams(): Record<string, string> {
  let params: Record<string, string> = {};
  const { search } = useLocation();
  const searchParams = new URLSearchParams(search);
  for (let param of searchParams) params[param[0]] = param[1];
  return params;
}
