<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmailSetting extends Model
{
    protected $fillable = [
        'smtp_host',
        'smtp_port',
        'smtp_username',
        'smtp_password',
        'smtp_encryption',
        'from_email',
        'from_name',
        'enable_tracking',
        'enable_unsubscribe',
        'unsubscribe_url',
        'webhooks',
        'user_id',
    ];

    protected $casts = [
        'enable_tracking' => 'boolean',
        'enable_unsubscribe' => 'boolean',
        'webhooks' => 'array',
    ];

    protected $hidden = [
        'smtp_password',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
