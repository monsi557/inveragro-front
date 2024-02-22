import { useNavigate, useParams } from "react-router-dom";

export default function useActualId() {
  const nav = useNavigate();
  const { id = "" } = useParams();
  const actualId = JSON.parse(id);
  const isNew = actualId.val === "new";
  return { isNew, nav, id: actualId.val as string };
}
