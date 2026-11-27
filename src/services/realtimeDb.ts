import {
  onValue,
  push,
  ref,
  remove,
  set,
  update,
  type Unsubscribe,
} from 'firebase/database';
import type {
  DailyLogEntry,
  Sprint,
  TrackedTopic,
  WorkItem,
} from '../data/adminPortal';
import type { BlogPost } from '../data/blogsPortal';
import type { ProjectConcept } from '../data/portfolio';
import { rtdb } from '../lib/firebase';
import type { ContactInquiry } from '../store/authSlice';

const PROJECTS_PATH = 'portfolio/projects';
const RESUME_META_PATH = 'portfolio/resumeMeta';
const INQUIRIES_PATH = 'inquiries';
const SPRINTS_PATH = 'admin/sprints';
const TASKS_PATH = 'admin/tasks';
const TOPICS_PATH = 'admin/topics';
const BLOGS_PATH = 'admin/blogs';
const DAILY_LOGS_PATH = 'admin/dailyLogs';

export interface ResumeMetaPayload {
  title: string;
  experienceBadge: string;
}

type StoredProject = ProjectConcept & {
  id?: string;
  createdAt?: number;
};

function mapSnapshotList<T extends { id?: string; createdAt?: number }>(
  raw: Record<string, T> | T[],
): T[] {
  const entries: T[] = Array.isArray(raw)
    ? raw.filter(Boolean)
    : Object.entries(raw).map(([key, value]) => ({
        ...value,
        id: value.id ?? key,
      }));
  return entries.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

export function subscribeProjects(
  onProjects: (projects: ProjectConcept[] | null) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (!rtdb) return () => {};

  return onValue(
    ref(rtdb, PROJECTS_PATH),
    (snapshot) => {
      if (!snapshot.exists()) {
        onProjects(null);
        return;
      }
      onProjects(
        mapSnapshotList(
          snapshot.val() as Record<string, StoredProject> | StoredProject[],
        ),
      );
    },
    (error) => onError(error.message),
  );
}

export async function seedProjectsToRtdb(
  projects: ProjectConcept[],
): Promise<void> {
  if (!rtdb) return;
  const payload: Record<string, StoredProject> = {};
  const now = Date.now();
  projects.forEach((project, idx) => {
    const key = `seed-${idx}-${project.code.toLowerCase()}`;
    payload[key] = {
      ...project,
      id: key,
      createdAt: now - idx * 1000,
    };
  });
  await set(ref(rtdb, PROJECTS_PATH), payload);
}

export async function createProjectInRtdb(
  project: ProjectConcept,
): Promise<string | null> {
  if (!rtdb) return null;
  const newRef = push(ref(rtdb, PROJECTS_PATH));
  const id = newRef.key;
  if (!id) return null;
  await set(newRef, { ...project, id, createdAt: Date.now() });
  return id;
}

export async function deleteProjectInRtdb(
  projectIdOrTitle: string,
  projects: ProjectConcept[],
): Promise<void> {
  if (!rtdb) return;
  const match = projects.find(
    (p) => p.id === projectIdOrTitle || p.title === projectIdOrTitle,
  );
  if (!match?.id) return;
  await remove(ref(rtdb, `${PROJECTS_PATH}/${match.id}`));
}

export function subscribeResumeMeta(
  onMeta: (meta: ResumeMetaPayload) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (!rtdb) return () => {};

  return onValue(
    ref(rtdb, RESUME_META_PATH),
    (snapshot) => {
      if (!snapshot.exists()) return;
      const val = snapshot.val() as Partial<ResumeMetaPayload>;
      if (val.title && val.experienceBadge) {
        onMeta({ title: val.title, experienceBadge: val.experienceBadge });
      }
    },
    (error) => onError(error.message),
  );
}

export async function saveResumeMetaToRtdb(
  meta: ResumeMetaPayload,
): Promise<void> {
  if (!rtdb) return;
  await set(ref(rtdb, RESUME_META_PATH), meta);
}

export function subscribeInquiries(
  onInquiries: (inquiries: ContactInquiry[]) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (!rtdb) return () => {};

  return onValue(
    ref(rtdb, INQUIRIES_PATH),
    (snapshot) => {
      if (!snapshot.exists()) {
        onInquiries([]);
        return;
      }

      const raw = snapshot.val() as Record<
        string,
        Omit<ContactInquiry, 'id'> & { timestamp?: number }
      >;
      const list = Object.entries(raw)
        .map(([id, value]) => ({
          id,
          name: value.name,
          email: value.email,
          subject: value.subject,
          createdAt: value.createdAt,
          status: value.status,
          timestamp: value.timestamp ?? 0,
        }))
        .sort((a, b) => b.timestamp - a.timestamp)
        .map(({ timestamp: _ts, ...rest }) => rest);

      onInquiries(list);
    },
    (error) => onError(error.message),
  );
}

export async function pushInquiryToRtdb(inquiry: {
  name: string;
  email: string;
  subject: string;
}): Promise<string | null> {
  if (!rtdb) return null;
  const newRef = push(ref(rtdb, INQUIRIES_PATH));
  const id = newRef.key;
  if (!id) return null;

  await set(newRef, {
    name: inquiry.name.trim() || 'Guest',
    email: inquiry.email.trim() || 'Not provided',
    subject: inquiry.subject.trim() || 'General collaboration',
    createdAt: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
    status: 'New',
    timestamp: Date.now(),
  });
  return id;
}

export async function updateInquiryStatusInRtdb(
  id: string,
  status: 'New' | 'Reviewed',
): Promise<void> {
  if (!rtdb) return;
  await update(ref(rtdb, `${INQUIRIES_PATH}/${id}`), { status });
}

export async function deleteInquiryInRtdb(id: string): Promise<void> {
  if (!rtdb) return;
  await remove(ref(rtdb, `${INQUIRIES_PATH}/${id}`));
}

// --- Jira Sprints ---
export function subscribeSprints(
  onSprints: (sprints: Sprint[] | null) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (!rtdb) return () => {};
  return onValue(
    ref(rtdb, SPRINTS_PATH),
    (snapshot) => {
      if (!snapshot.exists()) {
        onSprints(null);
        return;
      }
      onSprints(
        mapSnapshotList(snapshot.val() as Record<string, Sprint> | Sprint[]),
      );
    },
    (error) => onError(error.message),
  );
}

export async function createSprintInRtdb(
  sprint: Omit<Sprint, 'id'>,
): Promise<string | null> {
  if (!rtdb) return null;
  const newRef = push(ref(rtdb, SPRINTS_PATH));
  const id = newRef.key;
  if (!id) return null;
  await set(newRef, { ...sprint, id });
  return id;
}

export async function updateSprintInRtdb(
  id: string,
  patch: Partial<Sprint>,
): Promise<void> {
  if (!rtdb) return;
  await update(ref(rtdb, `${SPRINTS_PATH}/${id}`), patch);
}

export async function deleteSprintInRtdb(id: string): Promise<void> {
  if (!rtdb) return;
  await remove(ref(rtdb, `${SPRINTS_PATH}/${id}`));
}

// --- Azure / Jira Task Board ---
export function subscribeTasks(
  onTasks: (tasks: WorkItem[] | null) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (!rtdb) return () => {};
  return onValue(
    ref(rtdb, TASKS_PATH),
    (snapshot) => {
      if (!snapshot.exists()) {
        onTasks(null);
        return;
      }
      onTasks(
        mapSnapshotList(
          snapshot.val() as Record<string, WorkItem> | WorkItem[],
        ),
      );
    },
    (error) => onError(error.message),
  );
}

export async function createTaskInRtdb(
  task: Omit<WorkItem, 'id'>,
): Promise<string | null> {
  if (!rtdb) return null;
  const newRef = push(ref(rtdb, TASKS_PATH));
  const id = newRef.key;
  if (!id) return null;
  await set(newRef, { ...task, id });
  return id;
}

export async function updateTaskInRtdb(
  id: string,
  patch: Partial<WorkItem>,
): Promise<void> {
  if (!rtdb) return;
  await update(ref(rtdb, `${TASKS_PATH}/${id}`), patch);
}

export async function deleteTaskInRtdb(id: string): Promise<void> {
  if (!rtdb) return;
  await remove(ref(rtdb, `${TASKS_PATH}/${id}`));
}

// --- Topic Checklist ---
export function subscribeTopics(
  onTopics: (topics: TrackedTopic[] | null) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (!rtdb) return () => {};
  return onValue(
    ref(rtdb, TOPICS_PATH),
    (snapshot) => {
      if (!snapshot.exists()) {
        onTopics(null);
        return;
      }
      onTopics(
        mapSnapshotList(
          snapshot.val() as Record<string, TrackedTopic> | TrackedTopic[],
        ),
      );
    },
    (error) => onError(error.message),
  );
}

export async function createTopicInRtdb(
  topic: Omit<TrackedTopic, 'id'>,
): Promise<string | null> {
  if (!rtdb) return null;
  const newRef = push(ref(rtdb, TOPICS_PATH));
  const id = newRef.key;
  if (!id) return null;
  await set(newRef, { ...topic, id });
  return id;
}

export async function updateTopicInRtdb(
  id: string,
  patch: Partial<TrackedTopic>,
): Promise<void> {
  if (!rtdb) return;
  await update(ref(rtdb, `${TOPICS_PATH}/${id}`), patch);
}

export async function deleteTopicInRtdb(id: string): Promise<void> {
  if (!rtdb) return;
  await remove(ref(rtdb, `${TOPICS_PATH}/${id}`));
}

// --- Blogs (Hinglish Docs) ---
export function subscribeBlogs(
  onBlogs: (blogs: BlogPost[] | null) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (!rtdb) return () => {};
  return onValue(
    ref(rtdb, BLOGS_PATH),
    (snapshot) => {
      if (!snapshot.exists()) {
        onBlogs(null);
        return;
      }
      onBlogs(
        mapSnapshotList(
          snapshot.val() as Record<string, BlogPost> | BlogPost[],
        ),
      );
    },
    (error) => onError(error.message),
  );
}

export async function createBlogInRtdb(
  blog: Omit<BlogPost, 'id'>,
): Promise<string | null> {
  if (!rtdb) return null;
  const newRef = push(ref(rtdb, BLOGS_PATH));
  const id = newRef.key;
  if (!id) return null;
  await set(newRef, { ...blog, id });
  return id;
}

export async function updateBlogInRtdb(
  id: string,
  patch: Partial<BlogPost>,
): Promise<void> {
  if (!rtdb) return;
  await update(ref(rtdb, `${BLOGS_PATH}/${id}`), patch);
}

export async function deleteBlogInRtdb(id: string): Promise<void> {
  if (!rtdb) return;
  await remove(ref(rtdb, `${BLOGS_PATH}/${id}`));
}

export async function syncStarterBlogsToRtdb(
  blogs: BlogPost[],
): Promise<void> {
  if (!rtdb) return;
  const blogMap: Record<string, BlogPost> = {};
  blogs.forEach((blog) => {
    blogMap[blog.id] = blog;
  });
  await set(ref(rtdb, BLOGS_PATH), blogMap);
}

// --- Daily Log (What I Did / Do Next / Revised) ---
export function subscribeDailyLogs(
  onLogs: (logs: DailyLogEntry[] | null) => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (!rtdb) return () => {};
  return onValue(
    ref(rtdb, DAILY_LOGS_PATH),
    (snapshot) => {
      if (!snapshot.exists()) {
        onLogs(null);
        return;
      }
      onLogs(
        mapSnapshotList(
          snapshot.val() as Record<string, DailyLogEntry> | DailyLogEntry[],
        ),
      );
    },
    (error) => onError(error.message),
  );
}

export async function createDailyLogInRtdb(
  log: Omit<DailyLogEntry, 'id'>,
): Promise<string | null> {
  if (!rtdb) return null;
  const newRef = push(ref(rtdb, DAILY_LOGS_PATH));
  const id = newRef.key;
  if (!id) return null;
  await set(newRef, { ...log, id });
  return id;
}

export async function updateDailyLogInRtdb(
  id: string,
  patch: Partial<DailyLogEntry>,
): Promise<void> {
  if (!rtdb) return;
  await update(ref(rtdb, `${DAILY_LOGS_PATH}/${id}`), patch);
}

export async function deleteDailyLogInRtdb(id: string): Promise<void> {
  if (!rtdb) return;
  await remove(ref(rtdb, `${DAILY_LOGS_PATH}/${id}`));
}

export async function seedAdminPortalToRtdb(data: {
  sprints: Sprint[];
  tasks: WorkItem[];
  topics: TrackedTopic[];
  blogs: BlogPost[];
  dailyLogs: DailyLogEntry[];
}): Promise<void> {
  if (!rtdb) return;
  const sprintMap: Record<string, Sprint> = {};
  data.sprints.forEach((s) => {
    sprintMap[s.id] = s;
  });

  const taskMap: Record<string, WorkItem> = {};
  data.tasks.forEach((t) => {
    taskMap[t.id] = t;
  });

  const topicMap: Record<string, TrackedTopic> = {};
  data.topics.forEach((topic) => {
    topicMap[topic.id] = topic;
  });

  const blogMap: Record<string, BlogPost> = {};
  data.blogs.forEach((blog) => {
    blogMap[blog.id] = blog;
  });

  const dailyMap: Record<string, DailyLogEntry> = {};
  data.dailyLogs.forEach((entry) => {
    dailyMap[entry.id] = entry;
  });

  await Promise.all([
    set(ref(rtdb, SPRINTS_PATH), sprintMap),
    set(ref(rtdb, TASKS_PATH), taskMap),
    set(ref(rtdb, TOPICS_PATH), topicMap),
    set(ref(rtdb, BLOGS_PATH), blogMap),
    set(ref(rtdb, DAILY_LOGS_PATH), dailyMap),
  ]);
}
