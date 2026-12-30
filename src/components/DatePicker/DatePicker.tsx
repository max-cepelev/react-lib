import { clsx } from 'clsx';
import { Calendar1 } from 'lucide-react';
import { Calendar } from '../Calendar/Calendar';
import { InputGroup } from '../InputGroup/InputGroup';
import { Label } from '../Label/Label';
import { Popover } from '../Popover/Popover';
import { Typography } from '../Typography/Typography';
import * as styles from './styles.css';
import type { DatePickerProps } from './types';
import { useLogic } from './useLogic';

export const DatePicker = (props: DatePickerProps) => {
	const {
		calendarIcon,
		calendarProps = {},
		className,
		contentProps = {},
		fullWidth = false,
		inputProps = {},
		inputRef,
		label,
		name,
		openCalendarLabel = 'Открыть календарь',
		placeholder = 'дд.мм.гггг',
		popoverProps = {},
		ref,
		size = 'medium',
		style,
		triggerProps = {},
	} = props;
	const {
		ariaInvalid,
		controlRef,
		describedBy,
		disabled,
		disabledMatchers,
		displayedHelperText,
		displayedMonth,
		handleCalendarSelect,
		handleInputBlur,
		handleInputChange,
		handleInputKeyDown,
		helperTextId,
		inputId,
		inputValue,
		internalError,
		isInteractionDisabled,
		isInvalid,
		isOpen,
		readOnly,
		required,
		rootProps,
		selectedDate,
		setDisplayedMonth,
		setOpen,
	} = useLogic(props);
	const {
		'aria-describedby': _inputAriaDescribedBy,
		'aria-invalid': _inputAriaInvalid,
		className: inputClassName,
		inputMode,
		onBlur: _inputOnBlur,
		onChange: _inputOnChange,
		onKeyDown: _inputOnKeyDown,
		...restInputProps
	} = inputProps;
	const {
		'aria-label': triggerAriaLabel,
		className: triggerClassName,
		size: triggerSize,
		...restTriggerProps
	} = triggerProps;
	const {
		align = 'end',
		alignOffset = 0,
		anchor,
		side = 'bottom',
		...restContentProps
	} = contentProps;

	return (
		<Popover {...popoverProps} open={isOpen} onOpenChange={setOpen}>
			<div
				{...rootProps}
				data-slot="date-picker"
				data-disabled={disabled ? '' : undefined}
				data-readonly={readOnly ? '' : undefined}
				data-invalid={isInvalid ? '' : undefined}
				ref={ref}
				style={style}
				className={clsx(styles.root, fullWidth && styles.fullWidth, className)}
			>
				{label != null && (
					<Label
						htmlFor={inputId}
						disabled={disabled}
						error={isInvalid}
						required={required}
					>
						{label}
					</Label>
				)}

				<InputGroup
					ref={controlRef}
					data-slot="date-picker-control"
					data-size={size}
					className={styles.control}
				>
					<InputGroup.Input
						{...restInputProps}
						data-slot="date-picker-input"
						ref={inputRef}
						id={inputId}
						name={name}
						type="text"
						inputMode={inputMode ?? 'numeric'}
						value={inputValue}
						placeholder={placeholder}
						disabled={disabled}
						readOnly={readOnly}
						required={required}
						aria-invalid={ariaInvalid}
						aria-describedby={describedBy}
						className={inputClassName}
						onChange={handleInputChange}
						onBlur={handleInputBlur}
						onKeyDown={handleInputKeyDown}
					/>
					<InputGroup.Addon data-slot="date-picker-actions" align="inline-end">
						<Popover.Trigger
							disabled={isInteractionDisabled}
							render={
								<InputGroup.Button
									{...restTriggerProps}
									data-slot="date-picker-trigger"
									size={triggerSize ?? 'iconExtraSmall'}
									disabled={isInteractionDisabled}
									aria-label={triggerAriaLabel ?? openCalendarLabel}
									className={clsx(styles.trigger, triggerClassName)}
								>
									{calendarIcon ?? <Calendar1 />}
								</InputGroup.Button>
							}
						/>
					</InputGroup.Addon>
				</InputGroup>

				{displayedHelperText != null && (
					<Typography
						id={helperTextId}
						data-slot="date-picker-helper-text"
						component="p"
						variant="caption"
						color={isInvalid ? 'error' : 'secondary'}
						role={internalError ? 'alert' : undefined}
						className={styles.helperText}
					>
						{displayedHelperText}
					</Typography>
				)}
			</div>

			<Popover.Content
				{...restContentProps}
				data-slot="date-picker-content"
				align={align}
				alignOffset={alignOffset}
				anchor={anchor ?? controlRef}
				side={side}
			>
				<div data-slot="date-picker-calendar">
					<Calendar
						{...calendarProps}
						mode="single"
						required={required}
						month={displayedMonth}
						onMonthChange={setDisplayedMonth}
						selected={selectedDate ?? undefined}
						onSelect={handleCalendarSelect}
						disabled={
							disabledMatchers.length > 0 ? disabledMatchers : undefined
						}
					/>
				</div>
			</Popover.Content>
		</Popover>
	);
};
