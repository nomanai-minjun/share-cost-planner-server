import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Share Cost Planner API',
      version: '1.0.0',
      description: '비용 분담 플래너 애플리케이션의 백엔드 API',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            error: {
              type: 'object',
              properties: {
                code: {
                  type: 'string',
                  example: 'ERROR_CODE',
                },
                message: {
                  type: 'string',
                  example: 'Error message',
                },
              },
            },
          },
        },
        Project: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
            },
            name: {
              type: 'string',
            },
            template: {
              type: 'string',
              enum: ['wedding', 'travel', 'other'],
            },
            currency: {
              type: 'string',
              example: 'KRW',
            },
            budget: {
              type: 'number',
              nullable: true,
            },
            created_by: {
              type: 'string',
              format: 'uuid',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Category: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
            },
            project_id: {
              type: 'string',
              format: 'uuid',
            },
            name: {
              type: 'string',
            },
            icon: {
              type: 'string',
              nullable: true,
            },
            color: {
              type: 'string',
              nullable: true,
            },
            is_default: {
              type: 'boolean',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        ExpenseItem: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
            },
            project_id: {
              type: 'string',
              format: 'uuid',
            },
            category_id: {
              type: 'string',
              format: 'uuid',
              nullable: true,
            },
            name: {
              type: 'string',
            },
            estimated_cost: {
              type: 'number',
            },
            status: {
              type: 'string',
              enum: ['pending', 'in_progress', 'completed', 'over_budget'],
            },
            assigned_to: {
              type: 'string',
              format: 'uuid',
              nullable: true,
            },
            due_date: {
              type: 'string',
              format: 'date',
              nullable: true,
            },
            memo: {
              type: 'string',
              nullable: true,
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        ActualExpense: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
            },
            expense_item_id: {
              type: 'string',
              format: 'uuid',
            },
            amount: {
              type: 'number',
            },
            expense_date: {
              type: 'string',
              format: 'date',
            },
            paid_by: {
              type: 'string',
              format: 'uuid',
            },
            payment_method: {
              type: 'string',
              enum: ['card', 'cash', 'transfer'],
              nullable: true,
            },
            receipt_url: {
              type: 'string',
              nullable: true,
            },
            memo: {
              type: 'string',
              nullable: true,
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
    paths: {
      '/api/projects': {
        get: {
          tags: ['Projects'],
          summary: '내 프로젝트 목록 조회',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'Success',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/Project' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['Projects'],
          summary: '프로젝트 생성',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'template'],
                  properties: {
                    name: { type: 'string' },
                    template: { type: 'string', enum: ['wedding', 'travel', 'other'] },
                    currency: { type: 'string', default: 'KRW' },
                    budget: { type: 'number' },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: 'Created',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: { $ref: '#/components/schemas/Project' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/projects/{id}': {
        get: {
          tags: ['Projects'],
          summary: '프로젝트 상세 조회',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          responses: {
            200: {
              description: 'Success',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: { $ref: '#/components/schemas/Project' },
                    },
                  },
                },
              },
            },
          },
        },
        put: {
          tags: ['Projects'],
          summary: '프로젝트 수정 (관리자만)',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    budget: { type: 'number' },
                    currency: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Success',
            },
          },
        },
        delete: {
          tags: ['Projects'],
          summary: '프로젝트 삭제 (관리자만)',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          responses: {
            200: {
              description: 'Success',
            },
          },
        },
      },
      '/api/projects/{id}/categories': {
        get: {
          tags: ['Categories'],
          summary: '카테고리 목록 조회',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          responses: {
            200: {
              description: 'Success',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/Category' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['Categories'],
          summary: '카테고리 추가 (편집자 이상)',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name'],
                  properties: {
                    name: { type: 'string' },
                    icon: { type: 'string' },
                    color: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: 'Created',
            },
          },
        },
      },
      '/api/projects/{id}/expense-items': {
        get: {
          tags: ['Expense Items'],
          summary: '비용 항목 목록 조회',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          responses: {
            200: {
              description: 'Success',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/ExpenseItem' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['Expense Items'],
          summary: '비용 항목 추가 (편집자 이상)',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'estimated_cost'],
                  properties: {
                    name: { type: 'string' },
                    estimated_cost: { type: 'number' },
                    category_id: { type: 'string', format: 'uuid' },
                    assigned_to: { type: 'string', format: 'uuid' },
                    due_date: { type: 'string', format: 'date' },
                    memo: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: 'Created',
            },
          },
        },
      },
      '/api/projects/expense-items/{itemId}/actual-expenses': {
        get: {
          tags: ['Actual Expenses'],
          summary: '실제 지출 목록 조회',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'itemId',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          responses: {
            200: {
              description: 'Success',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/ActualExpense' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['Actual Expenses'],
          summary: '실제 지출 추가',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'itemId',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['amount', 'expense_date', 'splits'],
                  properties: {
                    amount: { type: 'number' },
                    expense_date: { type: 'string', format: 'date' },
                    payment_method: { type: 'string', enum: ['card', 'cash', 'transfer'] },
                    receipt_url: { type: 'string' },
                    memo: { type: 'string' },
                    splits: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          user_id: { type: 'string', format: 'uuid' },
                          amount: { type: 'number' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: 'Created',
            },
          },
        },
      },
      '/api/projects/{id}/summary': {
        get: {
          tags: ['Statistics'],
          summary: '프로젝트 전체 요약',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          responses: {
            200: {
              description: 'Success',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          total_estimated: { type: 'number' },
                          total_actual: { type: 'number' },
                          difference: { type: 'number' },
                          progress_percentage: { type: 'number' },
                          items_count: { type: 'number' },
                          completed_items: { type: 'number' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/projects/{id}/category-stats': {
        get: {
          tags: ['Statistics'],
          summary: '카테고리별 통계',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          responses: {
            200: {
              description: 'Success',
            },
          },
        },
      },
      '/api/projects/{id}/members': {
        get: {
          tags: ['Members'],
          summary: '멤버 목록 조회',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          responses: {
            200: {
              description: 'Success',
            },
          },
        },
      },
      '/api/projects/{id}/invite': {
        post: {
          tags: ['Members'],
          summary: '초대 링크 생성 (관리자만)',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['role'],
                  properties: {
                    role: { type: 'string', enum: ['admin', 'editor', 'viewer'] },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Success',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          token: { type: 'string' },
                          inviteUrl: { type: 'string' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: [],
};

export const swaggerSpec = swaggerJsdoc(options);
