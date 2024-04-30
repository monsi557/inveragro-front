import { useNavigate, useParams } from "react-router-dom";

export default function useActualId() {
  const nav = useNavigate();
  const { id = "" } = useParams();
  const actualId = JSON.parse(id);

  const isNew = actualId.val === "new";
  console.log(useParams(), actualId.isUS)
  const isUS = actualId?.isUS ? actualId.isUS : false
  return { isUS, isNew, nav, id: actualId.val as string };
}
