// Central data module. The actual content now lives in JSON files
// (site.json, projects.json, contributions.json) that Pages CMS edits
// directly — see .pages.yml. This file re-exports them under the same
// names the pages and components already import, so no template changes
// are needed beyond the about page.

import siteData from './site.json';
import projectsData from './projects.json';
import contributionsData from './contributions.json';

export const site = siteData;
export const socials = siteData.socials;
export const interests = siteData.interests;
export const education = siteData.education;
export const experience = siteData.experience;
export const writingCategories = siteData.writingCategories;
export const projects = projectsData.projects;
export const contributions = contributionsData.contributions;
