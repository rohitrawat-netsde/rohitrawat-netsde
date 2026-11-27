import {
  createAsyncThunk,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import {
  ABOUT_CONTENT,
  AI_SKILLS_CONTENT,
  CONTACT_CONTENT,
  EXPERIENCE_ITEMS,
  PROJECT_CATEGORIES,
  PROJECTS,
  RESUME_CONTENT,
  ROLES,
  SKILLS,
  type AboutContent,
  type AiSkillsContent,
  type ContactContent,
  type ExperienceItem,
  type ProjectCategory,
  type ProjectConcept,
  type ResumeContent,
  type SkillGroup,
} from '../data/portfolio';
import { isRealtimeDbConfigured } from '../lib/firebase';
import {
  createProjectInRtdb,
  deleteProjectInRtdb,
  saveResumeMetaToRtdb,
  seedProjectsToRtdb,
} from '../services/realtimeDb';

export type ProjectsViewMode = 'cards' | 'table';
export type ResumeViewMode = 'preview' | 'ai';
export type RtdbConnectionStatus = 'local' | 'connecting' | 'connected' | 'error';

export interface PortfolioState {
  selectedCategory: ProjectCategory;
  searchQuery: string;
  projectsView: ProjectsViewMode;
  categories: ProjectCategory[];
  roles: string[];
  roleIndex: number;
  charIndex: number;
  isDeleting: boolean;
  about: AboutContent;
  skills: SkillGroup[];
  projects: ProjectConcept[];
  experienceItems: ExperienceItem[];
  contact: ContactContent;
  resume: ResumeContent;
  aiSkills: AiSkillsContent;
  resumeViewMode: ResumeViewMode;
  rtdbStatus: RtdbConnectionStatus;
  rtdbError: string | null;
  rtdbProjectsSeeded: boolean;
}

const initialState: PortfolioState = {
  selectedCategory: 'All',
  searchQuery: '',
  projectsView: 'cards',
  categories: PROJECT_CATEGORIES,
  roles: ROLES,
  roleIndex: 0,
  charIndex: ROLES[0].length,
  isDeleting: true,
  about: ABOUT_CONTENT,
  skills: SKILLS,
  projects: PROJECTS,
  experienceItems: EXPERIENCE_ITEMS,
  contact: CONTACT_CONTENT,
  resume: RESUME_CONTENT,
  aiSkills: AI_SKILLS_CONTENT,
  resumeViewMode: 'preview',
  rtdbStatus: isRealtimeDbConfigured ? 'connecting' : 'local',
  rtdbError: null,
  rtdbProjectsSeeded: false,
};

export const saveProjectThunk = createAsyncThunk<
  void,
  ProjectConcept,
  { state: { portfolio: PortfolioState } }
>('portfolio/saveProject', async (project, { dispatch }) => {
  if (isRealtimeDbConfigured) {
    await createProjectInRtdb(project);
    return;
  }
  dispatch(addProject(project));
});

export const removeProjectThunk = createAsyncThunk<
  void,
  string,
  { state: { portfolio: PortfolioState } }
>('portfolio/removeProject', async (idOrTitle, { dispatch, getState }) => {
  if (isRealtimeDbConfigured) {
    const { projects } = getState().portfolio;
    const hasId = projects.some(
      (p) => (p.id === idOrTitle || p.title === idOrTitle) && Boolean(p.id),
    );
    if (hasId) {
      await deleteProjectInRtdb(idOrTitle, projects);
      return;
    }
  }
  dispatch(deleteProject(idOrTitle));
});

export const saveResumeMetaThunk = createAsyncThunk<
  void,
  { title: string; experienceBadge: string }
>('portfolio/saveResumeMeta', async (meta, { dispatch }) => {
  if (isRealtimeDbConfigured) {
    await saveResumeMetaToRtdb(meta);
    return;
  }
  dispatch(updateResumeMeta(meta));
});

export const seedPortfolioThunk = createAsyncThunk<
  void,
  void,
  { state: { portfolio: PortfolioState } }
>('portfolio/seedRtdb', async (_, { getState }) => {
  if (!isRealtimeDbConfigured) return;
  const { projects, resume } = getState().portfolio;
  await seedProjectsToRtdb(projects.length > 0 ? projects : PROJECTS);
  await saveResumeMetaToRtdb({
    title: resume.title,
    experienceBadge: resume.experienceBadge,
  });
});

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState,
  reducers: {
    setSelectedCategory(state, action: PayloadAction<ProjectCategory>) {
      state.selectedCategory = action.payload;
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setProjectsView(state, action: PayloadAction<ProjectsViewMode>) {
      state.projectsView = action.payload;
    },
    setResumeViewMode(state, action: PayloadAction<ResumeViewMode>) {
      state.resumeViewMode = action.payload;
    },
    setProjectsFromRtdb(
      state,
      action: PayloadAction<ProjectConcept[] | null>,
    ) {
      state.rtdbStatus = 'connected';
      state.rtdbError = null;
      if (action.payload === null) {
        state.rtdbProjectsSeeded = false;
      } else {
        state.rtdbProjectsSeeded = true;
        state.projects = action.payload;
      }
    },
    setRtdbStatus(
      state,
      action: PayloadAction<{
        status: RtdbConnectionStatus;
        error?: string | null;
      }>,
    ) {
      state.rtdbStatus = action.payload.status;
      state.rtdbError = action.payload.error ?? null;
    },
    addProject(state, action: PayloadAction<ProjectConcept>) {
      state.projects.unshift(action.payload);
    },
    deleteProject(state, action: PayloadAction<string>) {
      state.projects = state.projects.filter(
        (project) =>
          project.id !== action.payload && project.title !== action.payload,
      );
    },
    updateResumeMeta(
      state,
      action: PayloadAction<{ title: string; experienceBadge: string }>,
    ) {
      state.resume.title = action.payload.title;
      state.resume.experienceBadge = action.payload.experienceBadge;
    },
    stepTyping(state) {
      const current = state.roles[state.roleIndex];
      if (state.isDeleting) {
        state.charIndex -= 1;
        if (state.charIndex <= 0) {
          state.roleIndex = (state.roleIndex + 1) % state.roles.length;
          state.charIndex = 0;
          state.isDeleting = false;
        }
      } else {
        state.charIndex += 1;
        if (state.charIndex >= current.length) {
          state.charIndex = current.length;
          state.isDeleting = true;
        }
      }
    },
  },
});

export const {
  setSelectedCategory,
  setSearchQuery,
  setProjectsView,
  setResumeViewMode,
  setProjectsFromRtdb,
  setRtdbStatus,
  addProject,
  deleteProject,
  updateResumeMeta,
  stepTyping,
} = portfolioSlice.actions;

type PortfolioRoot = { portfolio: PortfolioState };

export const selectSelectedCategory = (state: PortfolioRoot): ProjectCategory =>
  state.portfolio.selectedCategory;

export const selectSearchQuery = (state: PortfolioRoot): string =>
  state.portfolio.searchQuery;

export const selectProjectsView = (state: PortfolioRoot): ProjectsViewMode =>
  state.portfolio.projectsView;

export const selectCategories = (state: PortfolioRoot): ProjectCategory[] =>
  state.portfolio.categories;

export const selectAboutContent = (state: PortfolioRoot): AboutContent =>
  state.portfolio.about;

export const selectSkills = (state: PortfolioRoot): SkillGroup[] =>
  state.portfolio.skills;

export const selectProjects = (state: PortfolioRoot): ProjectConcept[] =>
  state.portfolio.projects;

export const selectExperienceItems = (state: PortfolioRoot): ExperienceItem[] =>
  state.portfolio.experienceItems;

export const selectContactContent = (state: PortfolioRoot): ContactContent =>
  state.portfolio.contact;

export const selectResumeContent = (state: PortfolioRoot): ResumeContent =>
  state.portfolio.resume;

export const selectAiSkillsContent = (state: PortfolioRoot): AiSkillsContent =>
  state.portfolio.aiSkills;

export const selectResumeViewMode = (state: PortfolioRoot): ResumeViewMode =>
  state.portfolio.resumeViewMode;

export const selectRtdbStatus = (state: PortfolioRoot): RtdbConnectionStatus =>
  state.portfolio.rtdbStatus;

export const selectRtdbError = (state: PortfolioRoot): string | null =>
  state.portfolio.rtdbError;

export const selectRtdbProjectsSeeded = (state: PortfolioRoot): boolean =>
  state.portfolio.rtdbProjectsSeeded;

export const selectTypedRole = (state: PortfolioRoot): string =>
  state.portfolio.roles[state.portfolio.roleIndex].slice(
    0,
    state.portfolio.charIndex,
  );

export const selectFilteredProjects = createSelector(
  [selectProjects, selectSelectedCategory, selectSearchQuery],
  (projects, selectedCategory, searchQuery) => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory =
        selectedCategory === 'All' || project.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;

      return (
        project.title.toLowerCase().includes(query) ||
        project.category.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query) ||
        project.stack.some((tech) => tech.toLowerCase().includes(query))
      );
    });
  },
);

export default portfolioSlice.reducer;
