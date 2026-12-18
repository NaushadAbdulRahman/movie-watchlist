import { Link } from "react-router";
import { Message } from "../components/States.jsx";
import { buttonStyles } from "../lib/ui.js";

export default function NotFound({ what = "page" }) {
  return (
    <Message
      title={`This ${what} does not exist`}
      action={
        <Link to="/movies" className={buttonStyles.quiet}>
          Go to all movies
        </Link>
      }
    >
      It may have been deleted, or the link is wrong.
    </Message>
  );
}
