using System;
using System.ComponentModel.DataAnnotations;

namespace TaskManagementAPI.Models;

public enum TaskPriority
{
    Low = 0,
    Medium = 1,
    High = 2
}

public sealed class TaskItem
{
    public int Id { get; set; }

    [Required]
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public TaskPriority Priority { get; set; } = TaskPriority.Medium;

    // Status should default to "New"
    public string Status { get; set; } = "New";

    public string? AssignedTo { get; set; }

    public DateTime? DueDate { get; set; }

    // Soft delete
    public bool IsDeleted { get; set; }
}
