// The "*" shown after the label of a required field.
export default function RequiredMark() {
  return (
    <span aria-hidden="true" className="ms-1 text-destructive">
      *
    </span>
  );
}
