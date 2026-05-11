export const generateChartData = (count: number, min: number, max: number, prefix?: string) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months.slice(0, count).map((month) => ({
    name: month,
    value: Math.floor(Math.random() * (max - min + 1)) + min,
    // Add additional properties if needed
  }));
};