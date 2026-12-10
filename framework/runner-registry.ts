import { runAttachmentReferenceCleanupCase } from "./runners/attachment-reference-cleanup.runner";
import { runLocalizedErrorKeyCase } from "./runners/localized-error-key.runner";
import { runConditionalLookupAllMatchesCase } from "./runners/conditional-lookup-all-matches.runner";
import { runLookupUserFilterContractCase } from "./runners/lookup-user-filter-contract.runner";
import { runOAuthDeviceGrantCase } from "./runners/oauth-device-grant.runner";
import { runEmptyRecordPatchCase } from "./runners/empty-record-patch.runner";
import { runTqlEmptyDateCase } from "./runners/tql-empty-date.runner";
import { runGalleryPrimaryVisibleCase } from "./runners/gallery-primary-visible.runner";
import { runAutomationLegacyReciprocalLinkCase } from "./runners/automation-legacy-reciprocal-link.runner";
import { runSearchMatchesScopeCase } from "./runners/search-matches-scope.runner";
import { runByodbMigrationRetryCase } from "./runners/byodb-migration-retry.runner";
import { runAutomationScriptRuntimeCase } from "./runners/automation-script-runtime.runner";
import { runConcurrentBasePurgeCase } from "./runners/concurrent-base-purge.runner";
import { runLongFormulaRecomputeCase } from "./runners/long-formula-recompute.runner";
import { runNumericSwitchMatchingCase } from "./runners/numeric-switch-matching.runner";
import { runRequiredSelfLinkRingDeleteCase } from "./runners/required-self-link-ring-delete.runner";
import { runDatetimeDiffWholeDaysCase } from "./runners/datetime-diff-whole-days.runner";
import { runLinkedFilterInvalidOperatorCase } from "./runners/linked-filter-invalid-operator.runner";
import { runSelectChoiceNameLimitCase } from "./runners/select-choice-name-limit.runner";
import { runUserConversionCollaboratorsOnlyCase } from "./runners/user-conversion-collaborators-only.runner";
import { runNewFieldVisibleInUnhiddenViewCase } from "./runners/new-field-visible-in-unhidden-view.runner";
import { runPasteRecPrefixedTextCase } from "./runners/paste-rec-prefixed-text.runner";
import { runDuplicateBaseFilteredRollupCase } from "./runners/duplicate-base-filtered-rollup.runner";
import { runUrlAttachmentRefusedUpstreamCase } from "./runners/url-attachment-refused-upstream.runner";
import { runDuplicateReverseLinkFieldCase } from "./runners/duplicate-reverse-link-field.runner";
import { runCrossBaseTwoWayLinkAuthzCase } from "./runners/cross-base-two-way-link-authz.runner";
import { runDuplicateTableRowOrderCase } from "./runners/duplicate-table-row-order.runner";
import { runConditionalRollupFilterExitCase } from "./runners/conditional-rollup-filter-exit.runner";
import { runSelectChoiceIdWriteCase } from "./runners/select-choice-id-write.runner";
import { runEditorSelectAutocreateCase } from "./runners/editor-select-autocreate.runner";
import { runUserFieldNotifyDefaultCase } from "./runners/user-field-notify-default.runner";
import { runViewerButtonClickCase } from "./runners/viewer-button-click.runner";
import { runUnsupportedPrimaryCreateCase } from "./runners/unsupported-primary-create.runner";
import { runComputedDefaultNamesCase } from "./runners/computed-default-names.runner";
import { runFieldConversionValuesCase } from "./runners/field-conversion-values.runner";
import { runTypecastWriteValuesCase } from "./runners/typecast-write-values.runner";
import { runEmptyLinkRollupsCase } from "./runners/empty-link-rollups.runner";
import { runButtonFormulaReferenceCase } from "./runners/button-formula-reference.runner";
import { runSelectDefaultFollowsOptionsCase } from "./runners/select-default-follows-options.runner";
import { runCreatedByToTextCase } from "./runners/created-by-to-text.runner";
import { runDuplicateTableSystemFieldsCase } from "./runners/duplicate-table-system-fields.runner";
import { runCreatedTimeConversionCase } from "./runners/created-time-conversion.runner";
import { runDeletedLinkErrorChainCase } from "./runners/deleted-link-error-chain.runner";
import { runConditionalRollupUndoCase } from "./runners/conditional-rollup-undo.runner";
import { runComputedTypeChangeResetCase } from "./runners/computed-type-change-reset.runner";
import { runFormulaPatchExpressionCase } from "./runners/formula-patch-expression.runner";
import { runConditionalRollupCreateOptionsCase } from "./runners/conditional-rollup-create-options.runner";
import { runWorkdayDiffMatrixCase } from "./runners/workday-diff-matrix.runner";
import { runAuditFieldTrackingCase } from "./runners/audit-field-tracking.runner";
import { runButtonCountWritesCase } from "./runners/button-count-writes.runner";
import { runButtonClickCapCase } from "./runners/button-click-cap.runner";
import { runLookupInheritedDisplayCase } from "./runners/lookup-inherited-display.runner";
import { runLinkPasteAutocreateCase } from "./runners/link-paste-autocreate.runner";
import { runAuditUserNameResolvesCase } from "./runners/audit-user-name-resolves.runner";
import { runComputedValueLandsCase } from "./runners/computed-value-lands.runner";
import { runDeleteUndoRestoresCase } from "./runners/delete-undo-restores.runner";
import { runCrossBaseLinkDeleteCase } from "./runners/cross-base-link-delete.runner";
import { runExcelImportDuplicateColumnsCase } from "./runners/excel-import-duplicate-columns.runner";
import { runExcelImportOffsetHeaderCase } from "./runners/excel-import-offset-header.runner";
import { runGroupCollapseCase } from "./runners/group-collapse.runner";
import { runLinkDeleteReadableCase } from "./runners/link-delete-readable.runner";
import { runLegacyUniqueErrorCase } from "./runners/legacy-unique-error.runner";
import { runLookupFilterViewCase } from "./runners/lookup-filter-view.runner";
import { runLookupUserSnapshotSortCase } from "./runners/lookup-user-snapshot-sort.runner";
import { runUserGroupIdentityCase } from "./runners/user-group-identity.runner";
import { runHttpCheckCase } from "./runners/http-check.runner";
import { runNullMultiplicityLookupCase } from "./runners/null-multiplicity-lookup.runner";
import { runPasteByIdAlignmentCase } from "./runners/paste-by-id-alignment.runner";
import { runPasteNonCollaboratorUserCase } from "./runners/paste-non-collaborator-user.runner";
import { runRecordFlowCase } from "./runners/record-flow.runner";
import { runRequiredLinkBlocksDeleteCase } from "./runners/required-link-blocks-delete.runner";
import { runRequiredLinkRefreshCase } from "./runners/required-link-refresh.runner";
import { runStaleLookupRecastCase } from "./runners/stale-lookup-recast.runner";
import { runSearchViewFilterCase } from "./runners/search-view-filter.runner";
import { runMixedFieldSearchViewFilterCase } from "./runners/mixed-field-search-view-filter.runner";
import { runDeleteCollateralCase } from "./runners/delete-collateral.runner";
import { runPasteOverPendingFieldCase } from "./runners/paste-over-pending-field.runner";
import { runDuplicateSharedViewCase } from "./runners/duplicate-shared-view.runner";
import { runLegacyRecordIdCase } from "./runners/legacy-record-id.runner";
import { runShareSaveCase } from "./runners/share-save.runner";
import { runTableTrashInboundLinkCase } from "./runners/table-trash-inbound-link.runner";
import { runUserFieldNotifyBulkActionCase } from "./runners/user-field-notify-bulk-action.runner";
import { runUserFieldNotifyBurstCase } from "./runners/user-field-notify-burst.runner";
import { runUserFieldNotifyReplayCase } from "./runners/user-field-notify-replay.runner";
import { runViewFilterRealtimeCase } from "./runners/view-filter-realtime.runner";
import { runViewPropertyRealtimeCase } from "./runners/view-property-realtime.runner";
import { runViewFilterRoundtripCase } from "./runners/view-filter-roundtrip.runner";
import { runRestoreConditionalLookupCase } from "./runners/restore-conditional-lookup.runner";
import { runSparseViewFieldOrderCase } from "./runners/sparse-view-field-order.runner";
import { runConditionalFilterFieldRefsCase } from "./runners/conditional-filter-field-refs.runner";
import { runValueNormalizationCase } from "./runners/value-normalization.runner";
import { runLinkCellShapeCase } from "./runners/link-cell-shape.runner";
import { runRatingConversionCase } from "./runners/rating-conversion.runner";
import { runManualSortRealtimeCase } from "./runners/manual-sort-realtime.runner";
import { runRepeatedForeignLinksCase } from "./runners/repeated-foreign-links.runner";
import { runLegacyFieldIdCase } from "./runners/legacy-field-id.runner";
import { runNestedLookupRenameCase } from "./runners/nested-lookup-rename.runner";
import { runTableRestoreScopeCase } from "./runners/table-restore-scope.runner";
import { runRollupFilterPersistsCase } from "./runners/rollup-filter-persists.runner";
import { runLookupRetargetCase } from "./runners/lookup-retarget.runner";
import { runRequiredDefaultCase } from "./runners/required-default.runner";
import { runLegacyDateFilterCase } from "./runners/legacy-date-filter.runner";
import { runFormulaOverDateLookupCase } from "./runners/formula-over-date-lookup.runner";
import { runAggregationMixedCaseCase } from "./runners/aggregation-mixed-case.runner";
import { runCheckboxClearedDefaultCase } from "./runners/checkbox-cleared-default.runner";
import { runCsvHeadersDisabledCase } from "./runners/csv-headers-disabled.runner";
import { runLinkRenameKeepsConfigCase } from "./runners/link-rename-keeps-config.runner";
import { runUniqueToggleCleanupCase } from "./runners/unique-toggle-cleanup.runner";
import { runMultiFieldUpdateRealtimeCase } from "./runners/multi-field-update-realtime.runner";
import { runBaseImportFieldDescriptionCase } from "./runners/base-import-field-description.runner";
import { runUserWriteScopeCase } from "./runners/user-write-scope.runner";
import { runOrphanLinkFieldDeleteCase } from "./runners/orphan-link-field-delete.runner";
import { runTextToDateConversionCase } from "./runners/text-to-date-conversion.runner";
import { runButtonDisplayChangeCase } from "./runners/button-display-change.runner";
import { runLinkPickerPrimaryFieldCase } from "./runners/link-picker-primary-field.runner";
import { runRollupMetadataRenameCase } from "./runners/rollup-metadata-rename.runner";
import { runClearedDefaultCase } from "./runners/cleared-default.runner";
import { runLegacyGeneratedAuditColumnCase } from "./runners/legacy-generated-audit-column.runner";
import { runDeleteErrorStateTableCase } from "./runners/delete-error-state-table.runner";
import { runLinkPasteFormulaTitleCase } from "./runners/link-paste-formula-title.runner";
import { runGeneratedFormulaColumnCase } from "./runners/generated-formula-column.runner";
import { runIncomingLinkCleanupCase } from "./runners/incoming-link-cleanup.runner";
import { runFormulaErrorRepairCase } from "./runners/formula-error-repair.runner";
import { runSelectOptionRemovalRealtimeCase } from "./runners/select-option-removal-realtime.runner";
import { runAppendImportComputedCase } from "./runners/append-import-computed.runner";
import { runTiedSortOffsetCase } from "./runners/tied-sort-offset.runner";
import { runFormRequiredComputedCase } from "./runners/form-required-computed.runner";
import { runLookupConfigRealtimeCase } from "./runners/lookup-config-realtime.runner";
import { runUserMultiplicityFormulaCase } from "./runners/user-multiplicity-formula.runner";
import { runUserModeSwitchCase } from "./runners/user-mode-switch.runner";
import { runGroupedRangeOffsetCase } from "./runners/grouped-range-offset.runner";
import { runTableUsableAfterFailedUpdateCase } from "./runners/table-usable-after-failed-update.runner";
import { runRestoreInboundLinkCase } from "./runners/restore-inbound-link.runner";
import { runOversizedSelectChoiceCase } from "./runners/oversized-select-choice.runner";
import { runTimezoneAliasCase } from "./runners/timezone-alias.runner";
import { runDuplicateFieldRealtimeCase } from "./runners/duplicate-field-realtime.runner";
import { runUserFieldNotifyOnAssignCase } from "./runners/user-field-notify-on-assign.runner";
import { runMeFilterInViewCase } from "./runners/me-filter-in-view.runner";
import { runDuplicateSelectChoiceCase } from "./runners/duplicate-select-choice.runner";
import { runDatetimeDiffDefaultUnitCase } from "./runners/datetime-diff-default-unit.runner";
import { runIsWithinTodayFilterCase } from "./runners/is-within-today-filter.runner";
import { runSparseBatchUpdateCase } from "./runners/sparse-batch-update.runner";
import { runAiConfigOnlyChangePlanCase } from "./runners/ai-config-only-change-plan.runner";
import { runEmptyWriteNormalizationCase } from "./runners/empty-write-normalization.runner";
import { runArchiveRecountCase } from "./runners/archive-recount.runner";
import { runLinkPickerShareLookupCase } from "./runners/link-picker-share-lookup.runner";
import { runManyoneTypecastShapeCase } from "./runners/manyone-typecast-shape.runner";
import { runRowCountSearchProjectionCase } from "./runners/row-count-search-projection.runner";
import { runBooleanFormulaFilterCase } from "./runners/boolean-formula-filter.runner";
import { runDuplicateBaseRecentListCase } from "./runners/duplicate-base-recent-list.runner";
import { runFieldOptionPreservationCase } from "./runners/field-option-preservation.runner";
import { runDepartmentShareUserPickerCase } from "./runners/department-share-user-picker.runner";
import { runConditionalRollupUserMatchCase } from "./runners/conditional-rollup-user-match.runner";
import { runFromnowUnitCase } from "./runners/fromnow-unit.runner";
import { runWeekdayStartDayCase } from "./runners/weekday-start-day.runner";
import { runFormulaOverSystemColumnsCase } from "./runners/formula-over-system-columns.runner";
import { runNestedFilterConjunctionCase } from "./runners/nested-filter-conjunction.runner";
import { runStaleViewColumnMetaCase } from "./runners/stale-view-column-meta.runner";
import { runLookupSelectChoicesKeptCase } from "./runners/lookup-select-choices-kept.runner";
import { runShareCopyOutsidePanelCase } from "./runners/share-copy-outside-panel.runner";
import { runLookupMultiplicityVoCase } from "./runners/lookup-multiplicity-vo.runner";
import { runDateGroupStatisticsCase } from "./runners/date-group-statistics.runner";
import { runFormulaBranchErrorBackfillCase } from "./runners/formula-branch-error-backfill.runner";
import { runProvisionWindowReadRaceCase } from "./runners/provision-window-read-race.runner";
import { runNumberShowAsClearedCase } from "./runners/number-show-as-cleared.runner";
import { runSharePickerEmailOracleCase } from "./runners/share-picker-email-oracle.runner";
import { runWholeBaseShareReplayCase } from "./runners/whole-base-share-replay.runner";
import { runSidewaysPhotoDimensionsCase } from "./runners/sideways-photo-dimensions.runner";
import { runTwoWayLinkDeleteCleanupCase } from "./runners/two-way-link-delete-cleanup.runner";
import { runPluginSecretInListCase } from "./runners/plugin-secret-in-list.runner";
import { runUploadPathFromTheClientCase } from "./runners/upload-path-from-the-client.runner";
import { runOauthScopeNotWidenedCase } from "./runners/oauth-scope-not-widened.runner";
import { runHiddenNodeStillReferencedCase } from "./runners/hidden-node-still-referenced.runner";
import { runTokenReachesItsOwnArtifactCase } from "./runners/token-reaches-its-own-artifact.runner";
import { runFormSubmitFlagCannotBrickCase } from "./runners/form-submit-flag-cannot-brick.runner";
import { runLinkPickerForeignScopeCase } from "./runners/link-picker-foreign-scope.runner";
import { runRestrictedCannotShareABaseCase } from "./runners/restricted-cannot-share-a-base.runner";
import { runWideWindowSocketLoadCase } from "./runners/wide-window-socket-load.runner";
import { runSearchHiddenFieldInlinedViewCase } from "./runners/search-hidden-field-inlined-view.runner";
import { runProjectedGroupHeadersCase } from "./runners/projected-group-headers.runner";
import { runRollupExpressionConvertCase } from "./runners/rollup-expression-convert.runner";
import { runTableDeleteRealtimeCase } from "./runners/table-delete-realtime.runner";
import { runTrackedModifiedSortCase } from "./runners/tracked-modified-sort.runner";
import { runLookupOfLinkContainsCase } from "./runners/lookup-of-link-contains.runner";
import { runDeleteWithoutUndoCaptureCase } from "./runners/delete-without-undo-capture.runner";
import { runSingleFieldPendingStateCase } from "./runners/single-field-pending-state.runner";
import { runAuthorityCommentScopeCase } from "./runners/authority-comment-scope.runner";
import { runAuthorityArchiveRecordCase } from "./runners/authority-archive-record.runner";
import { runAuthorityPersistedViewQueryCase } from "./runners/authority-persisted-view-query.runner";
import { runGroupLocaleBrowserCase } from "./runners/group-locale-browser.runner";
import { runCommentDeleteBrowserCase } from "./runners/comment-delete-browser.runner";
import { runAuthorityUnreadableGroupCase } from "./runners/authority-unreadable-group.runner";
import { runDeletedTableCollaboratorRecoveryCase } from "./runners/deleted-table-collaborator-recovery.runner";
import { runLookupOfRollupCreateCase } from "./runners/lookup-of-rollup-create.runner";
import { runCircularAppendBurstCase } from "./runners/circular-append-burst.runner";
import { runRollupCreateValidationCase } from "./runners/rollup-create-validation.runner";
import { runConditionalRollupNestedOrMatrixCase } from "./runners/conditional-rollup-nested-or-matrix.runner";
import { runRollupLinkIdentityMatrixCase } from "./runners/rollup-link-identity-matrix.runner";
import { runConditionalRollupEditorBrowserCase } from "./runners/conditional-rollup-editor-browser.runner";
import { runLinkPickerTabSelectionBrowserCase } from "./runners/link-picker-tab-selection-browser.runner";
import { runAutonumberStringFilterCase } from "./runners/autonumber-string-filter.runner";
import { runCrossBaseConditionalBaseIdCase } from "./runners/cross-base-conditional-base-id.runner";
import { runGroupOnAnUnreadableColumnCase } from "./runners/group-on-an-unreadable-column.runner";
import { runJsonbLookupAggregateCase } from "./runners/jsonb-lookup-aggregate.runner";
import { runLegacyColumnVisibilityMetadataCase } from "./runners/legacy-column-visibility-metadata.runner";
import { runNestedUserArrayJoinCreateCase } from "./runners/nested-user-array-join-create.runner";
import { runOrFilteredRollupScopeCase } from "./runners/or-filtered-rollup-scope.runner";
import { runSameNamedFkBaseDuplicateCase } from "./runners/same-named-fk-base-duplicate.runner";
import { runSelectRollupUniqueAndCountCase } from "./runners/select-rollup-unique-and-count.runner";
import { runDateSortHiddenTimeCase } from "./runners/date-sort-hidden-time.runner";
import { runLookupNumberSortCase } from "./runners/lookup-number-sort.runner";
import { runRollupOverLookupValuesCase } from "./runners/rollup-over-lookup-values.runner";
import { runNewFieldInCustomizedViewCase } from "./runners/new-field-in-customized-view.runner";
import { runFormulaCascadeBlankNumberCase } from "./runners/formula-cascade-blank-number.runner";
import { runTrashBehindALookupOfLinkCase } from "./runners/trash-behind-a-lookup-of-link.runner";
import { runLinkNarrowedRollupRefreshCase } from "./runners/link-narrowed-rollup-refresh.runner";
import { runMultiRoleSearchScopeCase } from "./runners/multi-role-search-scope.runner";
import { runContainsFilterQuoteCase } from "./runners/contains-filter-quote.runner";
import { runSignupTokenCarriesNoCodeCase } from "./runners/signup-token-carries-no-code.runner";
import { runLinkTitleRealtimeCase } from "./runners/link-title-realtime.runner";
import { runConditionalLookupReturnChainCase } from "./runners/conditional-lookup-return-chain.runner";
import { runShareViewUnreadyDataDbCase } from "./runners/share-view-unready-data-db.runner";
import { runSharedFormCoverUrlCase } from "./runners/shared-form-cover-url.runner";
import { runSwitchMixedBranchStorageCase } from "./runners/switch-mixed-branch-storage.runner";
import { runUndoCursorAfterAFailedUndoCase } from "./runners/undo-cursor-after-a-failed-undo.runner";
import { runCollapsedGroupSelectionAggregationCase } from "./runners/collapsed-group-selection-aggregation.runner";
import { runLegacyTextOrderColumnDuplicateCase } from "./runners/legacy-text-order-column-duplicate.runner";
import { runMultiValueLookupNarrowingCase } from "./runners/multi-value-lookup-narrowing.runner";
import { runRollupConversionKeepsValuesCase } from "./runners/rollup-conversion-keeps-values.runner";
import { runUndoViewDeleteLinkScopeCase } from "./runners/undo-view-delete-link-scope.runner";
import { runCalendarAttachmentResignedCase } from "./runners/calendar-attachment-resigned.runner";
import { runBulkCreateOptionRealtimeCase } from "./runners/bulk-create-option-realtime.runner";
import { runGb2312CsvImportTextCase } from "./runners/gb2312-csv-import-text.runner";
import { runLinkTitleRecPrefixTypecastCase } from "./runners/link-title-rec-prefix-typecast.runner";
import { runLinkCurrencyTitleByIdCase } from "./runners/link-currency-title-by-id.runner";
import { runLinkMixedEntriesRejectedCase } from "./runners/link-mixed-entries-rejected.runner";
import { runDotTeaImportLookupMultiplicityCase } from "./runners/dottea-import-lookup-multiplicity.runner";
import { runDotTeaImportRequiredEmptyUsersCase } from "./runners/dottea-import-required-empty-users.runner";
import { runDotTeaImportDisconnectedConditionsCase } from "./runners/dottea-import-disconnected-conditions.runner";
import { runFieldlessTableTrashCase } from "./runners/fieldless-table-trash.runner";
import { runAuthorityRelativeDateScopeCase } from "./runners/authority-relative-date-scope.runner";
import { runSchemaChangeTableNodeCase } from "./runners/schema-change-table-node.runner";
import { runManyViewTableBaseCopyCase } from "./runners/many-view-table-base-copy.runner";
import { runTrashedDashboardFolderMoveCase } from "./runners/trashed-dashboard-folder-move.runner";
import { runUndoFieldDeleteRefillsConditionalLookupCase } from "./runners/undo-field-delete-refills-conditional-lookup.runner";
import { runTextConversionKeepsViewAndLinkFiltersCase } from "./runners/text-conversion-keeps-view-and-link-filters.runner";
import type {
  BugCase,
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  BugRunnerKind,
} from "./types";

type RunnerFn<K extends BugRunnerKind> = (
  bugCase: BugCaseFor<K>,
  context: BugRunContext,
) => Promise<BugProbeResult>;

// The dispatch seam. Adding a runner is three edits that the type system keeps
// honest: the config interface in types.ts, the entry in BugCaseConfigByRunner,
// and the implementation here — miss one and `pnpm check:types` fails.
const runners: { [K in BugRunnerKind]: RunnerFn<K> } = {
  "http-check": runHttpCheckCase,
  "record-flow": runRecordFlowCase,
  "group-collapse": runGroupCollapseCase,
  "share-save": runShareSaveCase,
  "view-filter-roundtrip": runViewFilterRoundtripCase,
  "lookup-filter-view": runLookupFilterViewCase,
  "lookup-user-snapshot-sort": runLookupUserSnapshotSortCase,
  "user-group-identity": runUserGroupIdentityCase,
  "computed-value-lands": runComputedValueLandsCase,
  "required-link-refresh": runRequiredLinkRefreshCase,
  "link-delete-readable": runLinkDeleteReadableCase,
  "table-trash-inbound-link": runTableTrashInboundLinkCase,
  "required-link-blocks-delete": runRequiredLinkBlocksDeleteCase,
  "legacy-unique-error": runLegacyUniqueErrorCase,
  "paste-non-collaborator-user": runPasteNonCollaboratorUserCase,
  "stale-lookup-recast": runStaleLookupRecastCase,
  "null-multiplicity-lookup": runNullMultiplicityLookupCase,
  "excel-import-duplicate-columns": runExcelImportDuplicateColumnsCase,
  "audit-user-name-resolves": runAuditUserNameResolvesCase,
  "view-filter-realtime": runViewFilterRealtimeCase,
  "view-property-realtime": runViewPropertyRealtimeCase,
  "delete-undo-restores": runDeleteUndoRestoresCase,
  "cross-base-link-delete": runCrossBaseLinkDeleteCase,
  "excel-import-offset-header": runExcelImportOffsetHeaderCase,
  "paste-by-id-alignment": runPasteByIdAlignmentCase,
  "search-view-filter": runSearchViewFilterCase,
  "mixed-field-search-view-filter": runMixedFieldSearchViewFilterCase,
  "delete-collateral": runDeleteCollateralCase,
  "user-field-notify-bulk-action": runUserFieldNotifyBulkActionCase,
  "user-field-notify-replay": runUserFieldNotifyReplayCase,
  "user-field-notify-burst": runUserFieldNotifyBurstCase,
  "paste-over-pending-field": runPasteOverPendingFieldCase,
  "duplicate-shared-view": runDuplicateSharedViewCase,
  "legacy-record-id": runLegacyRecordIdCase,
  "restore-conditional-lookup": runRestoreConditionalLookupCase,
  "sparse-view-field-order": runSparseViewFieldOrderCase,
  "conditional-filter-field-refs": runConditionalFilterFieldRefsCase,
  "value-normalization": runValueNormalizationCase,
  "link-cell-shape": runLinkCellShapeCase,
  "rating-conversion": runRatingConversionCase,
  "manual-sort-realtime": runManualSortRealtimeCase,
  "repeated-foreign-links": runRepeatedForeignLinksCase,
  "legacy-field-id": runLegacyFieldIdCase,
  "nested-lookup-rename": runNestedLookupRenameCase,
  "table-restore-scope": runTableRestoreScopeCase,
  "rollup-filter-persists": runRollupFilterPersistsCase,
  "lookup-retarget": runLookupRetargetCase,
  "required-default": runRequiredDefaultCase,
  "legacy-date-filter": runLegacyDateFilterCase,
  "formula-over-date-lookup": runFormulaOverDateLookupCase,
  "aggregation-mixed-case": runAggregationMixedCaseCase,
  "checkbox-cleared-default": runCheckboxClearedDefaultCase,
  "csv-headers-disabled": runCsvHeadersDisabledCase,
  "link-rename-keeps-config": runLinkRenameKeepsConfigCase,
  "unique-toggle-cleanup": runUniqueToggleCleanupCase,
  "multi-field-update-realtime": runMultiFieldUpdateRealtimeCase,
  "base-import-field-description": runBaseImportFieldDescriptionCase,
  "user-write-scope": runUserWriteScopeCase,
  "orphan-link-field-delete": runOrphanLinkFieldDeleteCase,
  "text-to-date-conversion": runTextToDateConversionCase,
  "button-display-change": runButtonDisplayChangeCase,
  "link-picker-primary-field": runLinkPickerPrimaryFieldCase,
  "rollup-metadata-rename": runRollupMetadataRenameCase,
  "cleared-default": runClearedDefaultCase,
  "legacy-generated-audit-column": runLegacyGeneratedAuditColumnCase,
  "delete-error-state-table": runDeleteErrorStateTableCase,
  "link-paste-formula-title": runLinkPasteFormulaTitleCase,
  "generated-formula-column": runGeneratedFormulaColumnCase,
  "incoming-link-cleanup": runIncomingLinkCleanupCase,
  "formula-error-repair": runFormulaErrorRepairCase,
  "select-option-removal-realtime": runSelectOptionRemovalRealtimeCase,
  "append-import-computed": runAppendImportComputedCase,
  "tied-sort-offset": runTiedSortOffsetCase,
  "form-required-computed": runFormRequiredComputedCase,
  "lookup-config-realtime": runLookupConfigRealtimeCase,
  "user-multiplicity-formula": runUserMultiplicityFormulaCase,
  "user-mode-switch": runUserModeSwitchCase,
  "grouped-range-offset": runGroupedRangeOffsetCase,
  "table-usable-after-failed-update": runTableUsableAfterFailedUpdateCase,
  "restore-inbound-link": runRestoreInboundLinkCase,
  "oversized-select-choice": runOversizedSelectChoiceCase,
  "timezone-alias": runTimezoneAliasCase,
  "duplicate-field-realtime": runDuplicateFieldRealtimeCase,
  "user-field-notify-on-assign": runUserFieldNotifyOnAssignCase,
  "me-filter-in-view": runMeFilterInViewCase,
  "duplicate-select-choice": runDuplicateSelectChoiceCase,
  "datetime-diff-default-unit": runDatetimeDiffDefaultUnitCase,
  "is-within-today-filter": runIsWithinTodayFilterCase,
  "sparse-batch-update": runSparseBatchUpdateCase,
  "lookup-of-rollup-create": runLookupOfRollupCreateCase,
  "ai-config-only-change-plan": runAiConfigOnlyChangePlanCase,
  "empty-write-normalization": runEmptyWriteNormalizationCase,
  "table-delete-realtime": runTableDeleteRealtimeCase,
  "archive-recount": runArchiveRecountCase,
  "date-group-statistics": runDateGroupStatisticsCase,
  "formula-branch-error-backfill": runFormulaBranchErrorBackfillCase,
  "provision-window-read-race": runProvisionWindowReadRaceCase,
  "number-show-as-cleared": runNumberShowAsClearedCase,
  "share-picker-email-oracle": runSharePickerEmailOracleCase,
  "whole-base-share-replay": runWholeBaseShareReplayCase,
  "sideways-photo-dimensions": runSidewaysPhotoDimensionsCase,
  "two-way-link-delete-cleanup": runTwoWayLinkDeleteCleanupCase,
  "plugin-secret-in-list": runPluginSecretInListCase,
  "upload-path-from-the-client": runUploadPathFromTheClientCase,
  "oauth-scope-not-widened": runOauthScopeNotWidenedCase,
  "hidden-node-still-referenced": runHiddenNodeStillReferencedCase,
  "token-reaches-its-own-artifact": runTokenReachesItsOwnArtifactCase,
  "form-submit-flag-cannot-brick": runFormSubmitFlagCannotBrickCase,
  "link-picker-foreign-scope": runLinkPickerForeignScopeCase,
  "restricted-cannot-share-a-base": runRestrictedCannotShareABaseCase,
  "wide-window-socket-load": runWideWindowSocketLoadCase,
  "search-hidden-field-inlined-view": runSearchHiddenFieldInlinedViewCase,
  "projected-group-headers": runProjectedGroupHeadersCase,
  "rollup-expression-convert": runRollupExpressionConvertCase,
  "lookup-multiplicity-vo": runLookupMultiplicityVoCase,
  "link-picker-share-lookup": runLinkPickerShareLookupCase,
  "manyone-typecast-shape": runManyoneTypecastShapeCase,
  "row-count-search-projection": runRowCountSearchProjectionCase,
  "share-copy-outside-panel": runShareCopyOutsidePanelCase,
  "lookup-select-choices-kept": runLookupSelectChoicesKeptCase,
  "boolean-formula-filter": runBooleanFormulaFilterCase,
  "duplicate-base-recent-list": runDuplicateBaseRecentListCase,
  "field-option-preservation": runFieldOptionPreservationCase,
  "department-share-user-picker": runDepartmentShareUserPickerCase,
  "stale-view-column-meta": runStaleViewColumnMetaCase,
  "nested-filter-conjunction": runNestedFilterConjunctionCase,
  "conditional-rollup-user-match": runConditionalRollupUserMatchCase,
  "weekday-start-day": runWeekdayStartDayCase,
  "fromnow-unit": runFromnowUnitCase,
  "formula-over-system-columns": runFormulaOverSystemColumnsCase,
  "tracked-modified-sort": runTrackedModifiedSortCase,
  "lookup-of-link-contains": runLookupOfLinkContainsCase,
  "delete-without-undo-capture": runDeleteWithoutUndoCaptureCase,
  "single-field-pending-state": runSingleFieldPendingStateCase,
  "authority-comment-scope": runAuthorityCommentScopeCase,
  "authority-archive-record": runAuthorityArchiveRecordCase,
  "authority-persisted-view-query": runAuthorityPersistedViewQueryCase,
  "group-locale-browser": runGroupLocaleBrowserCase,
  "comment-delete-browser": runCommentDeleteBrowserCase,
  "authority-unreadable-group": runAuthorityUnreadableGroupCase,
  "deleted-table-collaborator-recovery":
    runDeletedTableCollaboratorRecoveryCase,
  "circular-append-burst": runCircularAppendBurstCase,
  "rollup-create-validation": runRollupCreateValidationCase,
  "conditional-rollup-nested-or-matrix": runConditionalRollupNestedOrMatrixCase,
  "rollup-link-identity-matrix": runRollupLinkIdentityMatrixCase,
  "conditional-rollup-editor-browser": runConditionalRollupEditorBrowserCase,
  "link-picker-tab-selection-browser": runLinkPickerTabSelectionBrowserCase,
  "autonumber-string-filter": runAutonumberStringFilterCase,
  "cross-base-conditional-base-id": runCrossBaseConditionalBaseIdCase,
  "group-on-an-unreadable-column": runGroupOnAnUnreadableColumnCase,
  "jsonb-lookup-aggregate": runJsonbLookupAggregateCase,
  "legacy-column-visibility-metadata": runLegacyColumnVisibilityMetadataCase,
  "nested-user-array-join-create": runNestedUserArrayJoinCreateCase,
  "or-filtered-rollup-scope": runOrFilteredRollupScopeCase,
  "same-named-fk-base-duplicate": runSameNamedFkBaseDuplicateCase,
  "select-rollup-unique-and-count": runSelectRollupUniqueAndCountCase,
  "date-sort-hidden-time": runDateSortHiddenTimeCase,
  "lookup-number-sort": runLookupNumberSortCase,
  "rollup-over-lookup-values": runRollupOverLookupValuesCase,
  "new-field-in-customized-view": runNewFieldInCustomizedViewCase,
  "formula-cascade-blank-number": runFormulaCascadeBlankNumberCase,
  "trash-behind-a-lookup-of-link": runTrashBehindALookupOfLinkCase,
  "link-narrowed-rollup-refresh": runLinkNarrowedRollupRefreshCase,
  "multi-role-search-scope": runMultiRoleSearchScopeCase,
  "contains-filter-quote": runContainsFilterQuoteCase,
  "signup-token-carries-no-code": runSignupTokenCarriesNoCodeCase,
  "link-title-realtime": runLinkTitleRealtimeCase,
  "conditional-lookup-return-chain": runConditionalLookupReturnChainCase,
  "share-view-unready-data-db": runShareViewUnreadyDataDbCase,
  "shared-form-cover-url": runSharedFormCoverUrlCase,
  "switch-mixed-branch-storage": runSwitchMixedBranchStorageCase,
  "undo-cursor-after-a-failed-undo": runUndoCursorAfterAFailedUndoCase,
  "duplicate-table-system-fields": runDuplicateTableSystemFieldsCase,
  "created-time-conversion": runCreatedTimeConversionCase,
  "deleted-link-error-chain": runDeletedLinkErrorChainCase,
  "conditional-rollup-undo": runConditionalRollupUndoCase,
  "computed-type-change-reset": runComputedTypeChangeResetCase,
  "formula-patch-expression": runFormulaPatchExpressionCase,
  "conditional-rollup-create-options": runConditionalRollupCreateOptionsCase,
  "workday-diff-matrix": runWorkdayDiffMatrixCase,
  "audit-field-tracking": runAuditFieldTrackingCase,
  "button-count-writes": runButtonCountWritesCase,
  "button-click-cap": runButtonClickCapCase,
  "lookup-inherited-display": runLookupInheritedDisplayCase,
  "link-paste-autocreate": runLinkPasteAutocreateCase,
  "field-conversion-values": runFieldConversionValuesCase,
  "typecast-write-values": runTypecastWriteValuesCase,
  "empty-link-rollups": runEmptyLinkRollupsCase,
  "button-formula-reference": runButtonFormulaReferenceCase,
  "select-default-follows-options": runSelectDefaultFollowsOptionsCase,
  "created-by-to-text": runCreatedByToTextCase,
  "select-choice-id-write": runSelectChoiceIdWriteCase,
  "editor-select-autocreate": runEditorSelectAutocreateCase,
  "user-field-notify-default": runUserFieldNotifyDefaultCase,
  "viewer-button-click": runViewerButtonClickCase,
  "unsupported-primary-create": runUnsupportedPrimaryCreateCase,
  "computed-default-names": runComputedDefaultNamesCase,
  "empty-record-patch": runEmptyRecordPatchCase,
  "tql-empty-date": runTqlEmptyDateCase,
  "gallery-primary-visible": runGalleryPrimaryVisibleCase,
  "duplicate-table-row-order": runDuplicateTableRowOrderCase,
  "cross-base-two-way-link-authz": runCrossBaseTwoWayLinkAuthzCase,
  "automation-legacy-reciprocal-link": runAutomationLegacyReciprocalLinkCase,
  "search-matches-scope": runSearchMatchesScopeCase,
  "byodb-migration-retry": runByodbMigrationRetryCase,
  "automation-script-runtime": runAutomationScriptRuntimeCase,
  "numeric-switch-matching": runNumericSwitchMatchingCase,
  "long-formula-recompute": runLongFormulaRecomputeCase,
  "required-self-link-ring-delete": runRequiredSelfLinkRingDeleteCase,
  "concurrent-base-purge": runConcurrentBasePurgeCase,
  "datetime-diff-whole-days": runDatetimeDiffWholeDaysCase,
  "linked-filter-invalid-operator": runLinkedFilterInvalidOperatorCase,
  "select-choice-name-limit": runSelectChoiceNameLimitCase,
  "user-conversion-collaborators-only": runUserConversionCollaboratorsOnlyCase,
  "new-field-visible-in-unhidden-view": runNewFieldVisibleInUnhiddenViewCase,
  "paste-rec-prefixed-text": runPasteRecPrefixedTextCase,
  "duplicate-base-filtered-rollup": runDuplicateBaseFilteredRollupCase,
  "url-attachment-refused-upstream": runUrlAttachmentRefusedUpstreamCase,
  "duplicate-reverse-link-field": runDuplicateReverseLinkFieldCase,
  "conditional-rollup-filter-exit": runConditionalRollupFilterExitCase,
  "lookup-user-filter-contract": runLookupUserFilterContractCase,
  "conditional-lookup-all-matches": runConditionalLookupAllMatchesCase,
  "oauth-device-grant": runOAuthDeviceGrantCase,
  "localized-error-key": runLocalizedErrorKeyCase,
  "attachment-reference-cleanup": runAttachmentReferenceCleanupCase,
  "multi-value-lookup-narrowing": runMultiValueLookupNarrowingCase,
  "legacy-text-order-column-duplicate": runLegacyTextOrderColumnDuplicateCase,
  "rollup-conversion-keeps-values": runRollupConversionKeepsValuesCase,
  "collapsed-group-selection-aggregation":
    runCollapsedGroupSelectionAggregationCase,
  "undo-view-delete-link-scope": runUndoViewDeleteLinkScopeCase,
  "calendar-attachment-resigned": runCalendarAttachmentResignedCase,
  "bulk-create-option-realtime": runBulkCreateOptionRealtimeCase,
  "gb2312-csv-import-text": runGb2312CsvImportTextCase,
  "link-title-rec-prefix-typecast": runLinkTitleRecPrefixTypecastCase,
  "link-currency-title-by-id": runLinkCurrencyTitleByIdCase,
  "link-mixed-entries-rejected": runLinkMixedEntriesRejectedCase,
  "dottea-import-lookup-multiplicity": runDotTeaImportLookupMultiplicityCase,
  "dottea-import-required-empty-users": runDotTeaImportRequiredEmptyUsersCase,
  "dottea-import-disconnected-conditions":
    runDotTeaImportDisconnectedConditionsCase,
  "fieldless-table-trash": runFieldlessTableTrashCase,
  "authority-relative-date-scope": runAuthorityRelativeDateScopeCase,
  "schema-change-table-node": runSchemaChangeTableNodeCase,
  "many-view-table-base-copy": runManyViewTableBaseCopyCase,
  "trashed-dashboard-folder-move": runTrashedDashboardFolderMoveCase,
  "undo-field-delete-refills-conditional-lookup":
    runUndoFieldDeleteRefillsConditionalLookupCase,
  "text-conversion-keeps-view-and-link-filters":
    runTextConversionKeepsViewAndLinkFiltersCase,
};

export const executeRegisteredRunner = (
  bugCase: BugCase,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const runner = runners[bugCase.runner] as RunnerFn<BugRunnerKind>;
  if (!runner) {
    throw new Error(`No runner registered for kind "${bugCase.runner}"`);
  }
  return runner(bugCase as never, context);
};
