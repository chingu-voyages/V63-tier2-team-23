import Text from "@/components/Text/Text";
import Button from "@/components/Button/Button";
import Feedback from "@/components/Feedback/Feedback";
// import { useSelector } from "react-redux";
// import { eventsSelector } from "@/store/slice/event";

export default function LoadingEventDetail() {
  return <Feedback type="loading" message="Loading event..." />;
}
