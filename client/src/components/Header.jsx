export default function Header({ openCount }) {
  return <header><p className="brand">TaskFlow</p><h1>My tasks</h1><p role="status">{openCount} open</p></header>;
}
