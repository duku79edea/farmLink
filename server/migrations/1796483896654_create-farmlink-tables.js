exports.shorthands = undefined;
exports.up = (pgm) => {
    // Users table
    pgm.createTable('users', {
        id: {
            type: 'integer',
            primaryKey: true,
            notNull: true,
            generated: 'ALWAYS',
            identity: true
        },
        name: {
            type: 'varchar(100)',
            notNull: true
        },
        phone: {
            type: 'varchar(16)',
            notNull: true,
            unique: true
        },
        password_hash: {
            type: 'varchar(255)',
            notNull: true
        },
        role: {
            type: 'text',
            notNull: true,
            check: "role IN ('agent', 'admin')"
        },
        is_active: {
            type: 'boolean',
            notNull: true,
            default: true
        },
        created_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('CURRENT_TIMESTAMP')
        }
    });

    // Towns table
    pgm.createTable('towns', {
        id: {
            type: 'integer',
            primaryKey: true,
            notNull: true,
            generated: 'ALWAYS',
            identity: true
        },
        name: {
            type: 'varchar(100)',
            notNull: true
        },
        state: {
            type: 'varchar(100)',
            notNull: true
        }
    });

    pgm.addConstraint('towns', 'towns_name_state_unique', {
        unique: ['name', 'state']
    });

    // Markets table
    pgm.createTable('markets', {
        id: {
            type: 'integer',
            primaryKey: true,
            notNull: true,
            generated: 'ALWAYS',
            identity: true
        },
        town_id: {
            type: 'integer',
            notNull: true,
            references: 'towns(id)',
            onDelete: 'RESTRICT'
        },
        name: {
            type: 'varchar(100)',
            notNull: true
        }
    });

    pgm.addConstraint('markets', 'markets_name_town_unique', {
        unique: ['name', 'town_id']
    });

    // Crops table
    pgm.createTable('crops', {
        id: {
            type: 'integer',
            primaryKey: true,
            notNull: true,
            generated: 'ALWAYS',
            identity: true
        },
        name: {
            type: 'varchar(100)',
            notNull: true,
            unique: true
        },
        unit: {
            type: 'varchar(30)',
            notNull: true
        }
    });

    // Price table
    pgm.createTable('prices', {
        id: {
            type: 'integer',
            primaryKey: true,
            notNull: true,
            generated: 'ALWAYS',
            identity: true
        },
        market_id: {
            type: 'integer',
            notNull: true,
            references: 'markets(id)',
            onDelete: 'RESTRICT'
        },
        crop_id: {
            type: 'integer',
            notNull: true,
            references: 'crops(id)',
            onDelete: 'RESTRICT'
        },
        user_id: {
            type: 'integer',
            notNull: true,
            references: 'users(id)',
            onDelete: 'RESTRICT'
        },
        price: {
            type: 'numeric(12,2)',
            notNull: true,
            check: 'price > 0'
        },
        recorded_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('CURRENT_TIMESTAMP')
        }
    });

    pgm.createIndex(
        'prices',
        ['crop_id', 'market_id', 'recorded_at'],
        { name: 'prices_crop_market_recorded_at_idx' }
    );

    // Advice table
    pgm.createTable('advice', {
        id: {
            type: 'integer',
            primaryKey: true,
            notNull: true,
            generated: 'ALWAYS',
            identity: true
        },
        crop_id: {
            type: 'integer',
            notNull: true,
            references: 'crops(id)',
            onDelete: 'RESTRICT'
        },
        user_id: {
            type: 'integer',
            notNull: true,
            references: 'users(id)',
            onDelete: 'RESTRICT'
        },
        title: {
            type: 'varchar(150)',
            notNull: true
        },
        body: {
            type: 'text',
            notNull: true
        },
        season: {
            type: 'varchar(50)',
            notNull: true
        },
        created_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('CURRENT_TIMESTAMP')
        },
        updated_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('CURRENT_TIMESTAMP')
        }
    });

};

exports.down = (pgm) => {
    pgm.dropTable('advice');
    pgm.dropTable('prices');
    pgm.dropTable('crops');
    pgm.dropTable('markets');
    pgm.dropTable('towns');
    pgm.dropTable('users');
};
