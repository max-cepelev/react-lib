import {
	type ChangeEvent,
	type FocusEvent,
	type KeyboardEvent,
	type ReactNode,
	type SyntheticEvent,
	useCallback,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from 'react';
import type { OnSelectHandler } from 'react-day-picker';
import type { DatePickerProps, DatePickerValueChangeDetails } from '../types';
import {
	formatDateInput,
	getDisabledMatchers,
	isDateUnavailable,
	isSameDate,
	isValidDate,
	parseDateInput,
} from '../utils';

export const useLogic = (props: DatePickerProps) => {
	const {
		calendarIcon: _calendarIcon,
		calendarProps,
		className: _className,
		closeOnSelect = true,
		contentProps: _contentProps,
		defaultMonth,
		defaultOpen = false,
		defaultValue = null,
		disabled = false,
		error = false,
		formatDate = formatDateInput,
		fullWidth: _fullWidth,
		helperText,
		inputId: inputIdProp,
		inputProps,
		inputRef: _inputRef,
		invalidDateMessage = 'Некорректная дата',
		label: _label,
		max,
		min,
		month: monthProp,
		name: _name,
		onMonthChange,
		onOpenChange,
		onValueChange,
		open: openProp,
		openCalendarLabel: _openCalendarLabel,
		parseDate = parseDateInput,
		placeholder: _placeholder,
		popoverProps: _popoverProps,
		readOnly = false,
		ref: _ref,
		required = false,
		size: _size,
		style: _style,
		triggerProps: _triggerProps,
		unavailableDateMessage = 'Дата недоступна для выбора',
		value: valueProp,
		...rootProps
	} = props;
	const inputOnBlur = inputProps?.onBlur;
	const inputOnChange = inputProps?.onChange;
	const inputOnKeyDown = inputProps?.onKeyDown;
	const inputAriaDescribedBy = inputProps?.['aria-describedby'];
	const inputAriaInvalid = inputProps?.['aria-invalid'];

	const controlRef = useRef<HTMLDivElement>(null);
	const formatDateRef = useRef(formatDate);
	formatDateRef.current = formatDate;

	const generatedInputId = useId();
	const inputId = inputIdProp ?? generatedInputId;
	const helperTextId = `${inputId}-helper-text`;
	const isInteractionDisabled = disabled || readOnly;
	const isValueControlled = valueProp !== undefined;
	const isOpenControlled = openProp !== undefined;
	const isMonthControlled = monthProp !== undefined;

	const [uncontrolledValue, setUncontrolledValue] = useState<Date | null>(
		defaultValue,
	);
	const rawSelectedDate = isValueControlled ? valueProp : uncontrolledValue;
	const selectedDate = isValidDate(rawSelectedDate) ? rawSelectedDate : null;
	const selectedDateTime = selectedDate ? selectedDate.getTime() : null;
	const prevSelectedDateTimeRef = useRef(selectedDateTime);

	const [inputValue, setInputValue] = useState(() =>
		selectedDate ? formatDate(selectedDate) : '',
	);
	const [internalError, setInternalError] = useState<ReactNode | null>(null);
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
	const rawOpen = isOpenControlled ? openProp : uncontrolledOpen;
	const isOpen = isInteractionDisabled ? false : rawOpen;

	const [uncontrolledMonth, setUncontrolledMonth] = useState(() =>
		selectedDate
			? selectedDate
			: isValidDate(defaultMonth)
				? defaultMonth
				: new Date(),
	);
	const displayedMonth =
		isMonthControlled && isValidDate(monthProp) ? monthProp : uncontrolledMonth;
	const disabledMatchers = useMemo(
		() => getDisabledMatchers(calendarProps?.disabled, min, max),
		[calendarProps?.disabled, max, min],
	);

	const setOpen = useCallback(
		(nextOpen: boolean) => {
			if (isInteractionDisabled && nextOpen) {
				return;
			}

			if (!isOpenControlled) {
				setUncontrolledOpen(nextOpen);
			}

			onOpenChange?.(nextOpen);
		},
		[isInteractionDisabled, isOpenControlled, onOpenChange],
	);

	const setDisplayedMonth = useCallback(
		(nextMonth: Date) => {
			if (!isMonthControlled) {
				setUncontrolledMonth(nextMonth);
			}

			onMonthChange?.(nextMonth);
		},
		[isMonthControlled, onMonthChange],
	);

	const commitValue = useCallback(
		(nextValue: Date | null, details: DatePickerValueChangeDetails) => {
			if (!isValueControlled) {
				setUncontrolledValue(nextValue);

				if (nextValue) {
					setDisplayedMonth(nextValue);
				}
			}

			onValueChange?.(nextValue, details);
		},
		[isValueControlled, onValueChange, setDisplayedMonth],
	);

	const validateInput = useCallback(
		(input: string, event?: SyntheticEvent) => {
			const normalizedInput = input.trim();

			if (!normalizedInput) {
				setInternalError(null);

				if (selectedDate) {
					commitValue(null, { event, source: 'clear' });
				}

				if (isValueControlled) {
					setInputValue(selectedDate ? formatDate(selectedDate) : '');
				}
				return;
			}

			const parsedDate = parseDate(normalizedInput);

			if (!isValidDate(parsedDate)) {
				setInternalError(invalidDateMessage);
				return;
			}

			if (isDateUnavailable(parsedDate, disabledMatchers)) {
				setInternalError(unavailableDateMessage);
				return;
			}

			setInternalError(null);

			if (!isSameDate(parsedDate, selectedDate)) {
				commitValue(parsedDate, { event, source: 'input' });
			}

			setInputValue(
				isValueControlled
					? selectedDate
						? formatDate(selectedDate)
						: ''
					: formatDate(parsedDate),
			);
		},
		[
			commitValue,
			disabledMatchers,
			formatDate,
			invalidDateMessage,
			isValueControlled,
			parseDate,
			selectedDate,
			unavailableDateMessage,
		],
	);

	const handleInputChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			inputOnChange?.(event);

			if (isInteractionDisabled) {
				return;
			}

			setInputValue(event.target.value);
			setInternalError(null);
		},
		[inputOnChange, isInteractionDisabled],
	);

	const handleInputBlur = useCallback(
		(event: FocusEvent<HTMLInputElement>) => {
			inputOnBlur?.(event);

			if (isInteractionDisabled) {
				return;
			}

			validateInput(event.currentTarget.value, event);
		},
		[inputOnBlur, isInteractionDisabled, validateInput],
	);

	const handleInputKeyDown = useCallback(
		(event: KeyboardEvent<HTMLInputElement>) => {
			inputOnKeyDown?.(event);

			if (event.defaultPrevented || isInteractionDisabled) {
				return;
			}

			if (event.key === 'Enter') {
				event.preventDefault();
				validateInput(event.currentTarget.value, event);
			} else if (event.key === 'Escape') {
				const committedText = selectedDate ? formatDate(selectedDate) : '';
				const hasPendingChanges =
					inputValue !== committedText || internalError !== null;

				if (hasPendingChanges || isOpen) {
					event.stopPropagation();
				}

				if (hasPendingChanges) {
					setInputValue(committedText);
					setInternalError(null);
				}

				if (isOpen) {
					setOpen(false);
				}
			}
		},
		[
			formatDate,
			inputOnKeyDown,
			inputValue,
			internalError,
			isInteractionDisabled,
			isOpen,
			selectedDate,
			setOpen,
			validateInput,
		],
	);

	const handleCalendarSelect: OnSelectHandler<Date | undefined> = useCallback(
		(nextDate, _triggerDate, _modifiers, event) => {
			if (isInteractionDisabled || (!nextDate && required)) {
				return;
			}

			const resolvedDate = nextDate ?? null;
			setInternalError(null);
			commitValue(resolvedDate, {
				event,
				source: resolvedDate ? 'calendar' : 'clear',
			});

			setInputValue(
				isValueControlled
					? selectedDate
						? formatDate(selectedDate)
						: ''
					: resolvedDate
						? formatDate(resolvedDate)
						: '',
			);

			if (closeOnSelect) {
				setOpen(false);
			}
		},
		[
			closeOnSelect,
			commitValue,
			formatDate,
			isInteractionDisabled,
			isValueControlled,
			required,
			selectedDate,
			setOpen,
		],
	);

	useEffect(() => {
		if (prevSelectedDateTimeRef.current === selectedDateTime) {
			return;
		}

		prevSelectedDateTimeRef.current = selectedDateTime;

		const nextDate =
			selectedDateTime !== null ? new Date(selectedDateTime) : null;
		setInputValue(nextDate ? formatDateRef.current(nextDate) : '');
		setInternalError(null);

		if (nextDate && !isMonthControlled) {
			setUncontrolledMonth(nextDate);
		}
	}, [isMonthControlled, selectedDateTime]);

	useEffect(() => {
		if (isInteractionDisabled && rawOpen) {
			if (!isOpenControlled) {
				setUncontrolledOpen(false);
			}

			onOpenChange?.(false);
		}
	}, [isInteractionDisabled, isOpenControlled, onOpenChange, rawOpen]);

	const displayedHelperText = internalError ?? helperText;
	const isInvalid = Boolean(internalError) || error;
	const ariaInvalid = isInvalid ? true : inputAriaInvalid;
	const describedBy =
		[
			inputAriaDescribedBy,
			displayedHelperText != null ? helperTextId : undefined,
		]
			.filter(Boolean)
			.join(' ') || undefined;

	return {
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
	};
};
