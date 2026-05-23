export function setSearch(searchParam: string[] = []) {
  let textParam = '';
  searchParam.forEach((param) => {
    if (textParam != '') textParam += ' OR ';
    textParam += `${param} LIKE :value`;
  });
  return textParam;
}

export function setFilters(params: string): Object {
  if (params) {
    const splitParam = params.split(',');
    const obj: { [key: string]: unknown } = {};
    for (const item in splitParam) {
      const split = splitParam[item].split('=');

      if (split[1] != '') {
        obj[split[0]] = String(split[1]).trim();
      }
    }
    return obj;
  }
  return {};
}
