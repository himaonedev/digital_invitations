import type { Template } from './template.types';

export class TemplateClientService {
  static async saveAdminTemplate(template: Template) {
    const id = template.id;
    return await $fetch<Template>('/api/admin/templates' + (id ? '/' + id : ''), {
      method: id ? 'PATCH' : 'POST',
      body: template,
    });
  }
}
