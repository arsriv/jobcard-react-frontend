export function filterRecords(rows, query = '', status = '', priority = '') {
  const q = query.trim().toLowerCase()
  return rows.filter(
    (r) =>
      (!status || r.status === status) &&
      (!priority || r.priority === priority) &&
      (!q ||
        Object.values(r).some((value) =>
          String(value ?? '')
            .toLowerCase()
            .includes(q),
        )),
  )
}
