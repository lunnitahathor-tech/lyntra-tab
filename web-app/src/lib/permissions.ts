export const PERMISSIONS = {
    // Dashboard
    VIEW_DASHBOARD: 'view_dashboard',

    // Treasury
    VIEW_TREASURY: 'view_treasury',
    CREATE_MOVEMENT: 'create_movement',
    EDIT_MOVEMENT: 'edit_movement',
    DELETE_MOVEMENT: 'delete_movement',
    APPROVE_MOVEMENT: 'approve_movement',

    // Masters
    VIEW_MASTERS: 'view_masters',
    MANAGE_COMPANIES: 'manage_companies',
    MANAGE_BANKS: 'manage_banks',
    MANAGE_ACCOUNTS: 'manage_accounts',
    MANAGE_PRODUCTS: 'manage_products',
    MANAGE_CATEGORIES: 'manage_categories',
    MANAGE_TAGS: 'manage_tags',

    MANAGE_CONTACTS: 'manage_contacts',
    MANAGE_PAYMENT_METHODS: 'manage_payment_methods',


    // Tools
    VIEW_TOOLS: 'view_tools',
    MANAGE_CONNECTORS: 'manage_connectors',
    MANAGE_ASSISTANTS: 'manage_assistants',

    // Settings
    VIEW_SETTINGS: 'view_settings',
    MANAGE_USERS: 'manage_users',
    MANAGE_ROLES: 'manage_roles',
} as const;

export type PermissionKey = typeof PERMISSIONS[keyof typeof PERMISSIONS];

export const PERMISSION_GROUPS = {
    DASHBOARD: [PERMISSIONS.VIEW_DASHBOARD],
    TREASURY: [
        PERMISSIONS.VIEW_TREASURY,
        PERMISSIONS.CREATE_MOVEMENT,
        PERMISSIONS.EDIT_MOVEMENT,
        PERMISSIONS.DELETE_MOVEMENT,
        PERMISSIONS.APPROVE_MOVEMENT
    ],
    MASTERS: [
        PERMISSIONS.VIEW_MASTERS,
        PERMISSIONS.MANAGE_COMPANIES,
        PERMISSIONS.MANAGE_BANKS,
        PERMISSIONS.MANAGE_ACCOUNTS,
        PERMISSIONS.MANAGE_PRODUCTS,
        PERMISSIONS.MANAGE_CATEGORIES,
        PERMISSIONS.MANAGE_TAGS,

        PERMISSIONS.MANAGE_CATEGORIES,
        PERMISSIONS.MANAGE_TAGS,
        PERMISSIONS.MANAGE_CONTACTS,
        PERMISSIONS.MANAGE_PAYMENT_METHODS
    ],

    TOOLS: [
        PERMISSIONS.VIEW_TOOLS,
        PERMISSIONS.MANAGE_CONNECTORS,
        PERMISSIONS.MANAGE_ASSISTANTS
    ],
    SETTINGS: [
        PERMISSIONS.VIEW_SETTINGS,
        PERMISSIONS.MANAGE_USERS,
        PERMISSIONS.MANAGE_ROLES
    ]
};
