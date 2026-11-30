export interface Application {
  jobId: string;
  name: string;
  email: string;
  phone: string;
  cvName: string;
  coverLetter: string;
  appliedAt: string;
  status: "Terkirim" | "Dilihat" | "Interview" | "Ditolak" | "Diterima";
}

export interface PostedJob {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  description: string;
  createdAt: string;
}

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export const getApplications = () => read<Application[]>("rekrutin:applications", []);
export const saveApplication = (a: Application) => write("rekrutin:applications", [a, ...getApplications().filter((x) => x.jobId !== a.jobId)]);
export const removeApplication = (jobId: string) => write("rekrutin:applications", getApplications().filter((x) => x.jobId !== jobId));

export const getSaved = () => read<string[]>("rekrutin:saved", []);
export const toggleSaved = (jobId: string) => {
  const s = getSaved();
  const next = s.includes(jobId) ? s.filter((x) => x !== jobId) : [...s, jobId];
  write("rekrutin:saved", next);
  return next;
};

export const getPostedJobs = () => read<PostedJob[]>("rekrutin:posted", []);
export const savePostedJob = (j: PostedJob) => write("rekrutin:posted", [j, ...getPostedJobs()]);
