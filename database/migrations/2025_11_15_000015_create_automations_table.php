<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('automations', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->enum('trigger_type', ['subscribe', 'unsubscribe', 'campaign_sent', 'tag_added', 'custom_event'])->default('subscribe');
            $table->json('trigger_config')->nullable();
            $table->json('actions')->nullable(); // Sequence of actions to perform
            $table->json('conditions')->nullable(); // Conditions for triggering
            $table->boolean('is_active')->default(false);
            $table->enum('status', ['active', 'inactive', 'draft'])->default('draft');
            $table->timestamp('last_run_at')->nullable();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('automations');
    }
};
