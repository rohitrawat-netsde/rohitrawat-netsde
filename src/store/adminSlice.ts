import {
  createAsyncThunk,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import {
  DEFAULT_DAILY_LOGS,
  DEFAULT_SPRINTS,
  DEFAULT_TASKS,
  DEFAULT_TOPICS,
  type DailyLogEntry,
  type Sprint,
  type SprintStatus,
  type TopicCategory,
  type TopicConfidence,
  type TrackedTopic,
  type WorkItem,
  type WorkItemCadence,
  type WorkItemPriority,
  type WorkItemStatus,
} from '../data/adminPortal';
import {
  DEFAULT_BLOGS,
  type BlogCourse,
  type BlogPost,
  type BlogStatus,
} from '../data/blogsPortal';
import { isRealtimeDbConfigured } from '../lib/firebase';
import {
  createBlogInRtdb,
  createDailyLogInRtdb,
  createSprintInRtdb,
  createTaskInRtdb,
  createTopicInRtdb,
  deleteBlogInRtdb,
  deleteDailyLogInRtdb,
  deleteSprintInRtdb,
  deleteTaskInRtdb,
  deleteTopicInRtdb,
  seedAdminPortalToRtdb,
  updateBlogInRtdb,
  updateDailyLogInRtdb,
  updateSprintInRtdb,
  updateTaskInRtdb,
  updateTopicInRtdb,
} from '../services/realtimeDb';

export type AdminPortalTab =
  | 'overview'
  | 'daily'
  | 'sprints'
  | 'board'
  | 'topics'
  | 'blogs'
  | 'portfolio';

export type BoardViewMode = 'board' | 'table';
export type TopicStatusFilter = 'All' | 'Completed' | 'Pending';

export interface AdminPortalState {
  activeTab: AdminPortalTab;
  sprints: Sprint[];
  tasks: WorkItem[];
  topics: TrackedTopic[];
  blogs: BlogPost[];
  dailyLogs: DailyLogEntry[];
  sprintsSeededInRtdb: boolean;
  tasksSeededInRtdb: boolean;
  topicsSeededInRtdb: boolean;
  blogsSeededInRtdb: boolean;
  dailyLogsSeededInRtdb: boolean;

  boardViewMode: BoardViewMode;
  taskCadenceFilter: 'All' | WorkItemCadence;
  taskSprintFilter: string;
  taskStatusFilter: 'All' | WorkItemStatus;
  taskPriorityFilter: 'All' | WorkItemPriority;
  taskSearchQuery: string;
  taskPage: number;
  taskPageSize: number;

  topicStatusFilter: TopicStatusFilter;
  topicCategoryFilter: 'All' | TopicCategory;
  topicSearchQuery: string;
  topicPage: number;
  topicPageSize: number;

  blogCourseFilter: 'All' | BlogCourse;
  blogStatusFilter: 'All' | BlogStatus;
  blogSearchQuery: string;
  blogPage: number;
  blogPageSize: number;

  dailySearchQuery: string;
  dailyPage: number;
  dailyPageSize: number;
}

const initialState: AdminPortalState = {
  activeTab: 'overview',
  sprints: DEFAULT_SPRINTS,
  tasks: DEFAULT_TASKS,
  topics: DEFAULT_TOPICS,
  blogs: DEFAULT_BLOGS,
  dailyLogs: DEFAULT_DAILY_LOGS,
  sprintsSeededInRtdb: false,
  tasksSeededInRtdb: false,
  topicsSeededInRtdb: false,
  blogsSeededInRtdb: false,
  dailyLogsSeededInRtdb: false,

  boardViewMode: 'board',
  taskCadenceFilter: 'All',
  taskSprintFilter: 'All',
  taskStatusFilter: 'All',
  taskPriorityFilter: 'All',
  taskSearchQuery: '',
  taskPage: 1,
  taskPageSize: 6,

  topicStatusFilter: 'All',
  topicCategoryFilter: 'All',
  topicSearchQuery: '',
  topicPage: 1,
  topicPageSize: 5,

  blogCourseFilter: 'All',
  blogStatusFilter: 'All',
  blogSearchQuery: '',
  blogPage: 1,
  blogPageSize: 4,

  dailySearchQuery: '',
  dailyPage: 1,
  dailyPageSize: 4,
};

export const seedAdminDataThunk = createAsyncThunk<
  void,
  void,
  { state: { admin: AdminPortalState } }
>('admin/seedPortal', async (_, { getState }) => {
  if (!isRealtimeDbConfigured) return;
  const { sprints, tasks, topics, blogs, dailyLogs } = getState().admin;
  await seedAdminPortalToRtdb({
    sprints: sprints.length > 0 ? sprints : DEFAULT_SPRINTS,
    tasks: tasks.length > 0 ? tasks : DEFAULT_TASKS,
    topics: topics.length > 0 ? topics : DEFAULT_TOPICS,
    blogs: blogs.length > 0 ? blogs : DEFAULT_BLOGS,
    dailyLogs: dailyLogs.length > 0 ? dailyLogs : DEFAULT_DAILY_LOGS,
  });
});

export const createSprintThunk = createAsyncThunk<void, Omit<Sprint, 'id'>>(
  'admin/createSprint',
  async (payload, { dispatch }) => {
    if (isRealtimeDbConfigured) {
      await createSprintInRtdb(payload);
      return;
    }
    dispatch(addSprintLocal({ ...payload, id: `sprint-${Date.now()}` }));
  },
);

export const updateSprintStatusThunk = createAsyncThunk<
  void,
  { id: string; status: SprintStatus }
>('admin/updateSprintStatus', async ({ id, status }, { dispatch }) => {
  if (isRealtimeDbConfigured) {
    await updateSprintInRtdb(id, { status });
    return;
  }
  dispatch(updateSprintStatusLocal({ id, status }));
});

export const removeSprintThunk = createAsyncThunk<void, string>(
  'admin/removeSprint',
  async (id, { dispatch }) => {
    if (isRealtimeDbConfigured) {
      await deleteSprintInRtdb(id);
      return;
    }
    dispatch(deleteSprintLocal(id));
  },
);

export const createTaskThunk = createAsyncThunk<void, Omit<WorkItem, 'id'>>(
  'admin/createTask',
  async (payload, { dispatch }) => {
    if (isRealtimeDbConfigured) {
      await createTaskInRtdb(payload);
      return;
    }
    dispatch(addTaskLocal({ ...payload, id: `task-${Date.now()}` }));
  },
);

export const updateTaskPatchThunk = createAsyncThunk<
  void,
  { id: string; patch: Partial<WorkItem> }
>('admin/updateTaskPatch', async ({ id, patch }, { dispatch }) => {
  if (isRealtimeDbConfigured) {
    await updateTaskInRtdb(id, patch);
    return;
  }
  dispatch(updateTaskLocal({ id, patch }));
});

export const removeTaskThunk = createAsyncThunk<void, string>(
  'admin/removeTask',
  async (id, { dispatch }) => {
    if (isRealtimeDbConfigured) {
      await deleteTaskInRtdb(id);
      return;
    }
    dispatch(deleteTaskLocal(id));
  },
);

export const createTopicThunk = createAsyncThunk<
  void,
  Omit<TrackedTopic, 'id'>
>('admin/createTopic', async (payload, { dispatch }) => {
  if (isRealtimeDbConfigured) {
    await createTopicInRtdb(payload);
    return;
  }
  dispatch(addTopicLocal({ ...payload, id: `topic-${Date.now()}` }));
});

export const updateTopicPatchThunk = createAsyncThunk<
  void,
  { id: string; patch: Partial<TrackedTopic> }
>('admin/updateTopicPatch', async ({ id, patch }, { dispatch }) => {
  if (isRealtimeDbConfigured) {
    await updateTopicInRtdb(id, patch);
    return;
  }
  dispatch(updateTopicLocal({ id, patch }));
});

export const removeTopicThunk = createAsyncThunk<void, string>(
  'admin/removeTopic',
  async (id, { dispatch }) => {
    if (isRealtimeDbConfigured) {
      await deleteTopicInRtdb(id);
      return;
    }
    dispatch(deleteTopicLocal(id));
  },
);

export const createBlogThunk = createAsyncThunk<void, Omit<BlogPost, 'id'>>(
  'admin/createBlog',
  async (payload, { dispatch }) => {
    if (isRealtimeDbConfigured) {
      await createBlogInRtdb(payload);
      return;
    }
    dispatch(addBlogLocal({ ...payload, id: `blog-${Date.now()}` }));
  },
);

export const updateBlogPatchThunk = createAsyncThunk<
  void,
  { id: string; patch: Partial<BlogPost> }
>('admin/updateBlogPatch', async ({ id, patch }, { dispatch }) => {
  if (isRealtimeDbConfigured) {
    await updateBlogInRtdb(id, patch);
    return;
  }
  dispatch(updateBlogLocal({ id, patch }));
});

export const removeBlogThunk = createAsyncThunk<void, string>(
  'admin/removeBlog',
  async (id, { dispatch }) => {
    if (isRealtimeDbConfigured) {
      await deleteBlogInRtdb(id);
      return;
    }
    dispatch(deleteBlogLocal(id));
  },
);

export const createDailyLogThunk = createAsyncThunk<
  void,
  Omit<DailyLogEntry, 'id'>
>('admin/createDailyLog', async (payload, { dispatch }) => {
  if (isRealtimeDbConfigured) {
    await createDailyLogInRtdb(payload);
    return;
  }
  dispatch(addDailyLogLocal({ ...payload, id: `daily-${Date.now()}` }));
});

export const updateDailyLogPatchThunk = createAsyncThunk<
  void,
  { id: string; patch: Partial<DailyLogEntry> }
>('admin/updateDailyLogPatch', async ({ id, patch }, { dispatch }) => {
  if (isRealtimeDbConfigured) {
    await updateDailyLogInRtdb(id, patch);
    return;
  }
  dispatch(updateDailyLogLocal({ id, patch }));
});

export const removeDailyLogThunk = createAsyncThunk<void, string>(
  'admin/removeDailyLog',
  async (id, { dispatch }) => {
    if (isRealtimeDbConfigured) {
      await deleteDailyLogInRtdb(id);
      return;
    }
    dispatch(deleteDailyLogLocal(id));
  },
);

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    setActiveTab(state, action: PayloadAction<AdminPortalTab>) {
      state.activeTab = action.payload;
    },
    setSprintsFromRtdb(state, action: PayloadAction<Sprint[] | null>) {
      if (action.payload === null) {
        state.sprintsSeededInRtdb = false;
      } else {
        state.sprintsSeededInRtdb = true;
        state.sprints = action.payload;
      }
    },
    setTasksFromRtdb(state, action: PayloadAction<WorkItem[] | null>) {
      if (action.payload === null) {
        state.tasksSeededInRtdb = false;
      } else {
        state.tasksSeededInRtdb = true;
        state.tasks = action.payload;
      }
    },
    setTopicsFromRtdb(state, action: PayloadAction<TrackedTopic[] | null>) {
      if (action.payload === null) {
        state.topicsSeededInRtdb = false;
      } else {
        state.topicsSeededInRtdb = true;
        state.topics = action.payload;
      }
    },
    setBlogsFromRtdb(state, action: PayloadAction<BlogPost[] | null>) {
      if (action.payload === null) {
        state.blogsSeededInRtdb = false;
      } else {
        state.blogsSeededInRtdb = true;
        const defaultById = new Map(DEFAULT_BLOGS.map((b) => [b.id, b]));
        const rtdbById = new Map(action.payload.map((b) => [b.id, b]));

        // Keep RTDB posts (upgrading starter entries that lack newly added diagrams)
        const mergedRtdb = action.payload.map((rtdbBlog) => {
          const starter = defaultById.get(rtdbBlog.id);
          if (!starter) return rtdbBlog;
          if (!rtdbBlog.diagramImage && starter.diagramImage) {
            return { ...rtdbBlog, ...starter };
          }
          return { ...starter, ...rtdbBlog };
        });

        // Include newly added built-in course lessons not yet synced to RTDB
        const missingDefaults = DEFAULT_BLOGS.filter((d) => !rtdbById.has(d.id));
        state.blogs = [...mergedRtdb, ...missingDefaults];
      }
    },
    setDailyLogsFromRtdb(
      state,
      action: PayloadAction<DailyLogEntry[] | null>,
    ) {
      if (action.payload === null) {
        state.dailyLogsSeededInRtdb = false;
      } else {
        state.dailyLogsSeededInRtdb = true;
        state.dailyLogs = action.payload;
      }
    },

    // Local fallback mutations
    addSprintLocal(state, action: PayloadAction<Sprint>) {
      state.sprints.unshift(action.payload);
    },
    updateSprintStatusLocal(
      state,
      action: PayloadAction<{ id: string; status: SprintStatus }>,
    ) {
      const sprint = state.sprints.find((s) => s.id === action.payload.id);
      if (sprint) sprint.status = action.payload.status;
    },
    deleteSprintLocal(state, action: PayloadAction<string>) {
      state.sprints = state.sprints.filter((s) => s.id !== action.payload);
    },

    addTaskLocal(state, action: PayloadAction<WorkItem>) {
      state.tasks.unshift(action.payload);
    },
    updateTaskLocal(
      state,
      action: PayloadAction<{ id: string; patch: Partial<WorkItem> }>,
    ) {
      const task = state.tasks.find((t) => t.id === action.payload.id);
      if (task) Object.assign(task, action.payload.patch);
    },
    deleteTaskLocal(state, action: PayloadAction<string>) {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
    },

    addTopicLocal(state, action: PayloadAction<TrackedTopic>) {
      state.topics.unshift(action.payload);
    },
    updateTopicLocal(
      state,
      action: PayloadAction<{ id: string; patch: Partial<TrackedTopic> }>,
    ) {
      const topic = state.topics.find((t) => t.id === action.payload.id);
      if (topic) Object.assign(topic, action.payload.patch);
    },
    deleteTopicLocal(state, action: PayloadAction<string>) {
      state.topics = state.topics.filter((t) => t.id !== action.payload);
    },

    addBlogLocal(state, action: PayloadAction<BlogPost>) {
      state.blogs.unshift(action.payload);
    },
    updateBlogLocal(
      state,
      action: PayloadAction<{ id: string; patch: Partial<BlogPost> }>,
    ) {
      const blog = state.blogs.find((b) => b.id === action.payload.id);
      if (blog) Object.assign(blog, action.payload.patch);
    },
    deleteBlogLocal(state, action: PayloadAction<string>) {
      state.blogs = state.blogs.filter((b) => b.id !== action.payload);
    },

    addDailyLogLocal(state, action: PayloadAction<DailyLogEntry>) {
      state.dailyLogs.unshift(action.payload);
    },
    updateDailyLogLocal(
      state,
      action: PayloadAction<{ id: string; patch: Partial<DailyLogEntry> }>,
    ) {
      const entry = state.dailyLogs.find((d) => d.id === action.payload.id);
      if (entry) Object.assign(entry, action.payload.patch);
    },
    deleteDailyLogLocal(state, action: PayloadAction<string>) {
      state.dailyLogs = state.dailyLogs.filter((d) => d.id !== action.payload);
    },

    // Task board filters & pagination
    setBoardViewMode(state, action: PayloadAction<BoardViewMode>) {
      state.boardViewMode = action.payload;
    },
    setTaskCadenceFilter(
      state,
      action: PayloadAction<'All' | WorkItemCadence>,
    ) {
      state.taskCadenceFilter = action.payload;
      state.taskPage = 1;
    },
    setTaskSprintFilter(state, action: PayloadAction<string>) {
      state.taskSprintFilter = action.payload;
      state.taskPage = 1;
    },
    setTaskStatusFilter(state, action: PayloadAction<'All' | WorkItemStatus>) {
      state.taskStatusFilter = action.payload;
      state.taskPage = 1;
    },
    setTaskPriorityFilter(
      state,
      action: PayloadAction<'All' | WorkItemPriority>,
    ) {
      state.taskPriorityFilter = action.payload;
      state.taskPage = 1;
    },
    setTaskSearchQuery(state, action: PayloadAction<string>) {
      state.taskSearchQuery = action.payload;
      state.taskPage = 1;
    },
    setTaskPage(state, action: PayloadAction<number>) {
      state.taskPage = action.payload;
    },
    setTaskPageSize(state, action: PayloadAction<number>) {
      state.taskPageSize = action.payload;
      state.taskPage = 1;
    },

    // Topic checklist filters & pagination
    setTopicStatusFilter(state, action: PayloadAction<TopicStatusFilter>) {
      state.topicStatusFilter = action.payload;
      state.topicPage = 1;
    },
    setTopicCategoryFilter(
      state,
      action: PayloadAction<'All' | TopicCategory>,
    ) {
      state.topicCategoryFilter = action.payload;
      state.topicPage = 1;
    },
    setTopicSearchQuery(state, action: PayloadAction<string>) {
      state.topicSearchQuery = action.payload;
      state.topicPage = 1;
    },
    setTopicPage(state, action: PayloadAction<number>) {
      state.topicPage = action.payload;
    },
    setTopicPageSize(state, action: PayloadAction<number>) {
      state.topicPageSize = action.payload;
      state.topicPage = 1;
    },

    // Blogs filters & pagination
    setBlogCourseFilter(state, action: PayloadAction<'All' | BlogCourse>) {
      state.blogCourseFilter = action.payload;
      state.blogPage = 1;
    },
    setBlogStatusFilter(state, action: PayloadAction<'All' | BlogStatus>) {
      state.blogStatusFilter = action.payload;
      state.blogPage = 1;
    },
    setBlogSearchQuery(state, action: PayloadAction<string>) {
      state.blogSearchQuery = action.payload;
      state.blogPage = 1;
    },
    setBlogPage(state, action: PayloadAction<number>) {
      state.blogPage = action.payload;
    },
    setBlogPageSize(state, action: PayloadAction<number>) {
      state.blogPageSize = action.payload;
      state.blogPage = 1;
    },

    // Daily logs filters & pagination
    setDailySearchQuery(state, action: PayloadAction<string>) {
      state.dailySearchQuery = action.payload;
      state.dailyPage = 1;
    },
    setDailyPage(state, action: PayloadAction<number>) {
      state.dailyPage = action.payload;
    },
    setDailyPageSize(state, action: PayloadAction<number>) {
      state.dailyPageSize = action.payload;
      state.dailyPage = 1;
    },
  },
});

export const {
  setActiveTab,
  setSprintsFromRtdb,
  setTasksFromRtdb,
  setTopicsFromRtdb,
  setBlogsFromRtdb,
  setDailyLogsFromRtdb,
  addSprintLocal,
  updateSprintStatusLocal,
  deleteSprintLocal,
  addTaskLocal,
  updateTaskLocal,
  deleteTaskLocal,
  addTopicLocal,
  updateTopicLocal,
  deleteTopicLocal,
  addBlogLocal,
  updateBlogLocal,
  deleteBlogLocal,
  addDailyLogLocal,
  updateDailyLogLocal,
  deleteDailyLogLocal,
  setBoardViewMode,
  setTaskCadenceFilter,
  setTaskSprintFilter,
  setTaskStatusFilter,
  setTaskPriorityFilter,
  setTaskSearchQuery,
  setTaskPage,
  setTaskPageSize,
  setTopicStatusFilter,
  setTopicCategoryFilter,
  setTopicSearchQuery,
  setTopicPage,
  setTopicPageSize,
  setBlogCourseFilter,
  setBlogStatusFilter,
  setBlogSearchQuery,
  setBlogPage,
  setBlogPageSize,
  setDailySearchQuery,
  setDailyPage,
  setDailyPageSize,
} = adminSlice.actions;

type AdminRoot = { admin: AdminPortalState };

export const selectAdminTab = (state: AdminRoot): AdminPortalTab =>
  state.admin.activeTab;
export const selectSprints = (state: AdminRoot): Sprint[] =>
  state.admin.sprints;
export const selectTasks = (state: AdminRoot): WorkItem[] => state.admin.tasks;
export const selectTopics = (state: AdminRoot): TrackedTopic[] =>
  state.admin.topics;
export const selectBlogs = (state: AdminRoot): BlogPost[] => state.admin.blogs;
export const selectDailyLogs = (state: AdminRoot): DailyLogEntry[] =>
  state.admin.dailyLogs;
export const selectAdminRtdbSeeded = (state: AdminRoot): boolean =>
  state.admin.sprintsSeededInRtdb &&
  state.admin.tasksSeededInRtdb &&
  state.admin.topicsSeededInRtdb &&
  state.admin.blogsSeededInRtdb &&
  state.admin.dailyLogsSeededInRtdb;

export const selectBoardViewMode = (state: AdminRoot): BoardViewMode =>
  state.admin.boardViewMode;
export const selectTaskCadenceFilter = (
  state: AdminRoot,
): 'All' | WorkItemCadence => state.admin.taskCadenceFilter;
export const selectTaskSprintFilter = (state: AdminRoot): string =>
  state.admin.taskSprintFilter;
export const selectTaskStatusFilter = (
  state: AdminRoot,
): 'All' | WorkItemStatus => state.admin.taskStatusFilter;
export const selectTaskPriorityFilter = (
  state: AdminRoot,
): 'All' | WorkItemPriority => state.admin.taskPriorityFilter;
export const selectTaskSearchQuery = (state: AdminRoot): string =>
  state.admin.taskSearchQuery;
export const selectTaskPage = (state: AdminRoot): number =>
  state.admin.taskPage;
export const selectTaskPageSize = (state: AdminRoot): number =>
  state.admin.taskPageSize;

export const selectTopicStatusFilter = (state: AdminRoot): TopicStatusFilter =>
  state.admin.topicStatusFilter;
export const selectTopicCategoryFilter = (
  state: AdminRoot,
): 'All' | TopicCategory => state.admin.topicCategoryFilter;
export const selectTopicSearchQuery = (state: AdminRoot): string =>
  state.admin.topicSearchQuery;
export const selectTopicPage = (state: AdminRoot): number =>
  state.admin.topicPage;
export const selectTopicPageSize = (state: AdminRoot): number =>
  state.admin.topicPageSize;

export const selectBlogCourseFilter = (state: AdminRoot): 'All' | BlogCourse =>
  state.admin.blogCourseFilter;
export const selectBlogStatusFilter = (state: AdminRoot): 'All' | BlogStatus =>
  state.admin.blogStatusFilter;
export const selectBlogSearchQuery = (state: AdminRoot): string =>
  state.admin.blogSearchQuery;
export const selectBlogPage = (state: AdminRoot): number =>
  state.admin.blogPage;
export const selectBlogPageSize = (state: AdminRoot): number =>
  state.admin.blogPageSize;

export const selectDailySearchQuery = (state: AdminRoot): string =>
  state.admin.dailySearchQuery;
export const selectDailyPage = (state: AdminRoot): number =>
  state.admin.dailyPage;
export const selectDailyPageSize = (state: AdminRoot): number =>
  state.admin.dailyPageSize;

export const selectFilteredTasks = createSelector(
  [
    selectTasks,
    selectTaskCadenceFilter,
    selectTaskSprintFilter,
    selectTaskStatusFilter,
    selectTaskPriorityFilter,
    selectTaskSearchQuery,
  ],
  (tasks, cadence, sprintId, status, priority, search) => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (cadence !== 'All' && t.cadence !== cadence) return false;
      if (sprintId !== 'All' && t.sprintId !== sprintId) return false;
      if (status !== 'All' && t.status !== status) return false;
      if (priority !== 'All' && t.priority !== priority) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.topicTag.toLowerCase().includes(q)
      );
    });
  },
);

export const selectPaginatedTasks = createSelector(
  [selectFilteredTasks, selectTaskPage, selectTaskPageSize],
  (filtered, page, pageSize) => {
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  },
);

export const selectFilteredTopics = createSelector(
  [
    selectTopics,
    selectTopicStatusFilter,
    selectTopicCategoryFilter,
    selectTopicSearchQuery,
  ],
  (topics, status, category, search) => {
    const q = search.trim().toLowerCase();
    return topics.filter((topic) => {
      if (status === 'Completed' && !topic.checked) return false;
      if (status === 'Pending' && topic.checked) return false;
      if (category !== 'All' && topic.category !== category) return false;
      if (!q) return true;
      return (
        topic.title.toLowerCase().includes(q) ||
        topic.category.toLowerCase().includes(q) ||
        topic.notes.toLowerCase().includes(q) ||
        topic.subtopics.some((sub) => sub.toLowerCase().includes(q))
      );
    });
  },
);

export const selectPaginatedTopics = createSelector(
  [selectFilteredTopics, selectTopicPage, selectTopicPageSize],
  (filtered, page, pageSize) => {
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  },
);

export const selectFilteredBlogs = createSelector(
  [
    selectBlogs,
    selectBlogCourseFilter,
    selectBlogStatusFilter,
    selectBlogSearchQuery,
  ],
  (blogs, course, status, search) => {
    const q = search.trim().toLowerCase();
    return blogs.filter((blog) => {
      if (course !== 'All' && blog.course !== course) return false;
      if (status !== 'All' && blog.status !== status) return false;
      if (!q) return true;
      return (
        blog.title.toLowerCase().includes(q) ||
        blog.course.toLowerCase().includes(q) ||
        blog.summary.toLowerCase().includes(q) ||
        blog.hinglishContent.toLowerCase().includes(q) ||
        blog.codeExample.toLowerCase().includes(q) ||
        blog.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  },
);

export const selectPaginatedBlogs = createSelector(
  [selectFilteredBlogs, selectBlogPage, selectBlogPageSize],
  (filtered, page, pageSize) => {
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  },
);

export const selectFilteredDailyLogs = createSelector(
  [selectDailyLogs, selectDailySearchQuery],
  (logs, search) => {
    const q = search.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (entry) =>
        entry.date.toLowerCase().includes(q) ||
        entry.focusArea.toLowerCase().includes(q) ||
        entry.whatIDid.toLowerCase().includes(q) ||
        entry.whatIDoNext.toLowerCase().includes(q) ||
        entry.whatIRevised.toLowerCase().includes(q),
    );
  },
);

export const selectPaginatedDailyLogs = createSelector(
  [selectFilteredDailyLogs, selectDailyPage, selectDailyPageSize],
  (filtered, page, pageSize) => {
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  },
);

export const nextConfidence = (current: TopicConfidence): TopicConfidence =>
  current === 'Learning'
    ? 'Practicing'
    : current === 'Practicing'
      ? 'Mastered'
      : 'Learning';

export default adminSlice.reducer;
