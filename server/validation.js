export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES = ['Open', 'In Progress', 'Resolved'];

export function validateBug(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: { body: 'Send a JSON object.' } };
  }
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const priority = body.priority ?? 'Medium';
  const status = body.status ?? 'Open';
  const errors = {};
  if (!title || title.length > 100) errors.title = 'Title must contain 1 to 100 characters.';
  if (!description || description.length > 1000) errors.description = 'Description must contain 1 to 1000 characters.';
  if (!PRIORITIES.includes(priority)) errors.priority = 'Choose a valid priority.';
  if (!STATUSES.includes(status)) errors.status = 'Choose a valid status.';
  return { errors, data: { title, description, priority, status } };
}

export function validId(id) {
  return typeof id === 'string' && /^[a-fA-F0-9]{24}$/.test(id);
}
