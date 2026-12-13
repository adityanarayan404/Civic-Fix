const styles = {
  LOW: 'text-stone-500 dark:text-stone-400',
  MEDIUM: 'text-sky-700 dark:text-sky-300',
  HIGH: 'text-orange-700 dark:text-orange-300',
  CRITICAL: 'text-red-700 dark:text-red-300'
};

const dots = {
  LOW: 'bg-stone-400',
  MEDIUM: 'bg-sky-500',
  HIGH: 'bg-orange-500',
  CRITICAL: 'bg-red-500'
};

function PriorityBadge({ priority }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider ${styles[priority] || styles.LOW}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dots[priority] || dots.LOW}`} />
      {priority}
    </span>
  );
}

export default PriorityBadge;
