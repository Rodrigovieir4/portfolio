/**
 * Ponto único de entrada do conteúdo.
 *
 * O app Next importa somente daqui. Assim, mudar o formato interno de um
 * arquivo de dados não vaza para dentro dos componentes.
 */

export * from "./locale"
export * from "./schema"

export { profile } from "./data/profile"
export { allSkills, skillGroups, skillName } from "./data/skills"
export {
  clientProjects,
  featuredProjects,
  personalProjects,
  projectBySlug,
  projects,
} from "./data/projects"
export { caseBySlug, cases } from "./data/cases"
export { ideaBySlug, ideas } from "./data/ideas"
export { experiences, workExperiences } from "./data/experience"
export { milestones } from "./data/milestones"
export { certifications, certificationsByCategory } from "./data/certifications"
export { languages } from "./data/languages"

export { stats } from "./stats"
